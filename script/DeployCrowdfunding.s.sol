// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/Crowdfunding.sol";

contract DeployCrowdfunding is Script {
    function run() external {
        vm.startBroadcast();
        new Crowdfunding(
            "My Crowdfunding Project", // Замените на название вашего проекта
            "Description of the project", // Замените на описание
            1 ether // Цель в wei (например, 1 ETH)
        );
        vm.stopBroadcast();
    }
}