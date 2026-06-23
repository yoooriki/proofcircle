// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface IERC20 {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

/// @title ProofCircle
/// @notice Community tasks, peer verification, portable reputation and rewards.
contract ProofCircle {
    enum TaskState {
        Open,
        Claimed,
        Submitted,
        Completed,
        Cancelled
    }

    struct Circle {
        address owner;
        address rewardToken;
        string metadataURI;
        uint32 verificationThreshold;
        uint64 memberCount;
    }

    struct Task {
        uint256 circleId;
        address creator;
        address contributor;
        uint96 reward;
        TaskState state;
        string metadataURI;
        string proofURI;
        uint32 verificationCount;
    }

    struct Attestation {
        uint256 circleId;
        uint256 taskId;
        uint64 issuedAt;
        string metadataURI;
    }

    uint256 public circleCount;
    uint256 public taskCount;
    mapping(uint256 => Circle) public circles;
    mapping(uint256 => Task) public tasks;
    mapping(uint256 => mapping(address => bool)) public isMember;
    mapping(uint256 => mapping(address => bool)) public hasVerified;
    mapping(uint256 => uint256) public treasuryBalance;
    mapping(uint256 => bool) public treasuryFundedTask;
    mapping(address => uint256) public reputation;
    mapping(address => Attestation[]) private _attestations;
    mapping(uint256 => address[]) private _members;
    address[] private _contributors;
    mapping(address => bool) private _isContributor;

    uint256 private _locked = 1;

    error Unauthorized();
    error InvalidState();
    error InvalidInput();
    error AlreadyMember();
    error AlreadyVerified();
    error TransferFailed();
    error UnsupportedToken();
    error InsufficientTreasury();
    error ImpossibleThreshold();

    event CircleCreated(
        uint256 indexed circleId,
        address indexed owner,
        address rewardToken,
        string metadataURI
    );
    event MemberAdded(uint256 indexed circleId, address indexed member);
    event TreasuryFunded(
        uint256 indexed circleId,
        address indexed funder,
        uint256 amount
    );
    event TreasuryWithdrawn(
        uint256 indexed circleId,
        address indexed recipient,
        uint256 amount
    );
    event TaskCreated(
        uint256 indexed taskId,
        uint256 indexed circleId,
        address indexed creator,
        uint256 reward,
        string metadataURI
    );
    event TaskClaimed(uint256 indexed taskId, address indexed contributor);
    event WorkSubmitted(uint256 indexed taskId, string proofURI);
    event TaskCancelled(uint256 indexed taskId);
    event ContributionVerified(
        uint256 indexed taskId,
        address indexed verifier,
        uint256 verificationCount
    );
    event ContributionAttested(
        uint256 indexed taskId,
        address indexed contributor,
        string metadataURI
    );

    modifier nonReentrant() {
        if (_locked != 1) revert Unauthorized();
        _locked = 2;
        _;
        _locked = 1;
    }

    modifier onlyCircleOwner(uint256 circleId) {
        if (circles[circleId].owner != msg.sender) revert Unauthorized();
        _;
    }

    function createCircle(
        string calldata metadataURI,
        address rewardToken,
        uint32 verificationThreshold
    ) external returns (uint256 circleId) {
        if (bytes(metadataURI).length == 0 || verificationThreshold == 0) {
            revert InvalidInput();
        }

        circleId = ++circleCount;
        circles[circleId] = Circle({
            owner: msg.sender,
            rewardToken: rewardToken,
            metadataURI: metadataURI,
            verificationThreshold: verificationThreshold,
            memberCount: 1
        });
        isMember[circleId][msg.sender] = true;
        _members[circleId].push(msg.sender);

        emit CircleCreated(circleId, msg.sender, rewardToken, metadataURI);
        emit MemberAdded(circleId, msg.sender);
    }

    function addMember(uint256 circleId, address member)
        external
        onlyCircleOwner(circleId)
    {
        if (member == address(0)) revert InvalidInput();
        if (isMember[circleId][member]) revert AlreadyMember();
        isMember[circleId][member] = true;
        _members[circleId].push(member);
        circles[circleId].memberCount++;
        emit MemberAdded(circleId, member);
    }

    function createTask(
        uint256 circleId,
        string calldata metadataURI,
        uint96 reward
    ) external nonReentrant returns (uint256 taskId) {
        Circle storage circle = circles[circleId];
        if (!isMember[circleId][msg.sender]) revert Unauthorized();
        if (bytes(metadataURI).length == 0) revert InvalidInput();
        if (circle.memberCount <= circle.verificationThreshold) {
            revert ImpossibleThreshold();
        }

        if (reward > 0) {
            if (circle.rewardToken == address(0)) revert InvalidInput();
            _pullExact(circle.rewardToken, msg.sender, reward);
        }

        taskId = _createTask(circleId, metadataURI, reward, false);
    }

    function fundCircle(uint256 circleId, uint256 amount)
        external
        nonReentrant
    {
        Circle storage circle = circles[circleId];
        if (circle.owner == address(0) || circle.rewardToken == address(0) || amount == 0) {
            revert InvalidInput();
        }

        _pullExact(circle.rewardToken, msg.sender, amount);
        treasuryBalance[circleId] += amount;
        emit TreasuryFunded(circleId, msg.sender, amount);
    }

    function createTreasuryTask(
        uint256 circleId,
        string calldata metadataURI,
        uint96 reward
    ) external onlyCircleOwner(circleId) returns (uint256 taskId) {
        if (bytes(metadataURI).length == 0) revert InvalidInput();
        if (circles[circleId].memberCount <= circles[circleId].verificationThreshold) {
            revert ImpossibleThreshold();
        }
        if (reward > treasuryBalance[circleId]) revert InsufficientTreasury();

        treasuryBalance[circleId] -= reward;
        taskId = _createTask(circleId, metadataURI, reward, true);
    }

    function withdrawCircleFunds(
        uint256 circleId,
        address recipient,
        uint256 amount
    ) external onlyCircleOwner(circleId) nonReentrant {
        if (recipient == address(0) || amount == 0) revert InvalidInput();
        if (amount > treasuryBalance[circleId]) revert InsufficientTreasury();

        treasuryBalance[circleId] -= amount;
        _safeTransfer(circles[circleId].rewardToken, recipient, amount);
        emit TreasuryWithdrawn(circleId, recipient, amount);
    }

    function _createTask(
        uint256 circleId,
        string calldata metadataURI,
        uint96 reward,
        bool fromTreasury
    ) private returns (uint256 taskId) {
        taskId = ++taskCount;
        tasks[taskId] = Task({
            circleId: circleId,
            creator: msg.sender,
            contributor: address(0),
            reward: reward,
            state: TaskState.Open,
            metadataURI: metadataURI,
            proofURI: "",
            verificationCount: 0
        });
        treasuryFundedTask[taskId] = fromTreasury;

        emit TaskCreated(taskId, circleId, msg.sender, reward, metadataURI);
    }

    function claimTask(uint256 taskId) external {
        Task storage task = tasks[taskId];
        if (task.state != TaskState.Open) revert InvalidState();
        if (!isMember[task.circleId][msg.sender]) revert Unauthorized();

        task.contributor = msg.sender;
        task.state = TaskState.Claimed;
        emit TaskClaimed(taskId, msg.sender);
    }

    function submitWork(uint256 taskId, string calldata proofURI) external {
        Task storage task = tasks[taskId];
        if (task.state != TaskState.Claimed || task.contributor != msg.sender) {
            revert Unauthorized();
        }
        if (bytes(proofURI).length == 0) revert InvalidInput();

        task.proofURI = proofURI;
        task.state = TaskState.Submitted;
        emit WorkSubmitted(taskId, proofURI);
    }

    function cancelTask(uint256 taskId) external nonReentrant {
        Task storage task = tasks[taskId];
        if (task.creator != msg.sender) revert Unauthorized();
        if (task.state != TaskState.Open) revert InvalidState();

        task.state = TaskState.Cancelled;
        if (task.reward > 0) {
            if (treasuryFundedTask[taskId]) {
                treasuryBalance[task.circleId] += task.reward;
            } else {
                address rewardToken = circles[task.circleId].rewardToken;
                _safeTransfer(rewardToken, task.creator, task.reward);
            }
        }

        emit TaskCancelled(taskId);
    }

    function verifyContribution(uint256 taskId)
        external
        nonReentrant
    {
        Task storage task = tasks[taskId];
        if (task.state != TaskState.Submitted) revert InvalidState();
        if (!isMember[task.circleId][msg.sender] || msg.sender == task.contributor) {
            revert Unauthorized();
        }
        if (hasVerified[taskId][msg.sender]) revert AlreadyVerified();

        hasVerified[taskId][msg.sender] = true;
        task.verificationCount++;
        emit ContributionVerified(taskId, msg.sender, task.verificationCount);

        Circle storage circle = circles[task.circleId];
        if (task.verificationCount >= circle.verificationThreshold) {
            task.state = TaskState.Completed;
            _attestations[task.contributor].push(
                Attestation({
                    circleId: task.circleId,
                    taskId: taskId,
                    issuedAt: uint64(block.timestamp),
                    metadataURI: task.metadataURI
                })
            );
            reputation[task.contributor] += 100;
            if (!_isContributor[task.contributor]) {
                _isContributor[task.contributor] = true;
                _contributors.push(task.contributor);
            }

            if (task.reward > 0) {
                _safeTransfer(circle.rewardToken, task.contributor, task.reward);
            }

            emit ContributionAttested(taskId, task.contributor, task.metadataURI);
        }
    }

    function attestationCount(address contributor) external view returns (uint256) {
        return _attestations[contributor].length;
    }

    function memberAt(uint256 circleId, uint256 index)
        external
        view
        returns (address)
    {
        return _members[circleId][index];
    }

    function contributorCount() external view returns (uint256) {
        return _contributors.length;
    }

    function contributorAt(uint256 index) external view returns (address) {
        return _contributors[index];
    }

    function attestationAt(address contributor, uint256 index)
        external
        view
        returns (Attestation memory)
    {
        return _attestations[contributor][index];
    }

    function _safeTransfer(address token, address to, uint256 amount) private {
        (bool success, bytes memory data) = token.call(
            abi.encodeCall(IERC20.transfer, (to, amount))
        );
        if (!success || (data.length != 0 && !abi.decode(data, (bool)))) {
            revert TransferFailed();
        }
    }

    function _safeTransferFrom(
        address token,
        address from,
        address to,
        uint256 amount
    ) private {
        (bool success, bytes memory data) = token.call(
            abi.encodeCall(IERC20.transferFrom, (from, to, amount))
        );
        if (!success || (data.length != 0 && !abi.decode(data, (bool)))) {
            revert TransferFailed();
        }
    }

    function _pullExact(address token, address from, uint256 amount) private {
        uint256 balanceBefore = IERC20(token).balanceOf(address(this));
        _safeTransferFrom(token, from, address(this), amount);
        uint256 received = IERC20(token).balanceOf(address(this)) - balanceBefore;
        if (received != amount) revert UnsupportedToken();
    }
}
