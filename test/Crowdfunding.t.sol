// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/Crowdfunding.sol";

contract CrowdfundingTest is Test {
    Crowdfunding public crowdfunding;
    address owner = address(0x1);
    address donor1 = address(0x2);
    address donor2 = address(0x3);

    function setUp() public {
        vm.prank(owner);
        crowdfunding = new Crowdfunding("Test Project", "A test project", 10 ether);
    }

    function testFund() public {
        vm.prank(donor1);
        crowdfunding.fund{value: 1 ether}();
        assertEq(crowdfunding.totalFunds(), 1 ether);
        (address donor, uint amount) = crowdfunding.donors(0);
        assertEq(donor, donor1);
        assertEq(amount, 1 ether);
    }

    function testWithdraw() public {
        vm.prank(donor1);
        crowdfunding.fund{value: 2 ether}();
        vm.prank(owner);
        crowdfunding.withdraw();
        assertEq(crowdfunding.totalFunds(), 0);
    }

}
