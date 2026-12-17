// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
/// @title BlindRaise — design sketch for Flap Launcher integration (BNB testnet)
/// Contributions arrive as commitments; only the progress band is public.
/// On deadline below target, contributors reclaim with their opening.
contract BlindRaise {
    uint256 public immutable target; uint256 public immutable deadline;
    uint256 private total; bool public closed;
    mapping(bytes32 => uint256) private sealedAmount;
    event Contributed(bytes32 commitment, uint8 progressBand);
    event Refunded(bytes32 commitment);
    constructor(uint256 _target, uint256 _deadline) { target = _target; deadline = _deadline; }
    function band() public view returns (uint8) {
        uint256 p = total * 100 / target;
        return p >= 100 ? 100 : p >= 75 ? 75 : p >= 50 ? 50 : p >= 25 ? 25 : 0;
    }
    function contribute(bytes32 commitment) external payable {
        require(!closed && block.timestamp < deadline, "closed");
        sealedAmount[commitment] = msg.value; total += msg.value;
        emit Contributed(commitment, band());
    }
    function refund(bytes32 commitment) external {
        require(block.timestamp >= deadline && total < target, "not failed");
        uint256 amt = sealedAmount[commitment]; sealedAmount[commitment] = 0;
        require(amt > 0, "nothing"); payable(msg.sender).transfer(amt);
        emit Refunded(commitment);
    }
}
