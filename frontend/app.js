window.addEventListener("DOMContentLoaded", async () => {
  // ВСТАВЬТЕ СЮДА АДРЕС КОНТРАКТА ПОСЛЕ ДЕПЛОЯ
  const contractAddress = "0x95ae5C37986De48aeEc1eD93781AC06d71BCED91";

  // ABI вашего контракта (скопируйте из out/Crowdfunding.sol/Crowdfunding.json)
  const abi = [
    {
      "inputs": [
        { "internalType": "string", "name": "_name", "type": "string" },
        { "internalType": "string", "name": "_description", "type": "string" },
        { "internalType": "uint256", "name": "_goal", "type": "uint256" }
      ],
      "stateMutability": "nonpayable",
      "type": "constructor"
    },
    {
      "inputs": [],
      "name": "donorCount",
      "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [{ "internalType": "uint256", "name": "index", "type": "uint256" }],
      "name": "donors",
      "outputs": [
        { "internalType": "address", "name": "donor", "type": "address" },
        { "internalType": "uint256", "name": "amount", "type": "uint256" }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "description",
      "outputs": [{ "internalType": "string", "name": "", "type": "string" }],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "fund",
      "outputs": [],
      "stateMutability": "payable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "goal",
      "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "owner",
      "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "projectName",
      "outputs": [{ "internalType": "string", "name": "", "type": "string" }],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "refund",
      "outputs": [],
      "stateMutability": "payable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "totalFunds",
      "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "withdraw",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    }
  ];

  const connectBtn = document.getElementById("connectBtn");
  const fundBtn = document.getElementById("fundBtn");
  const withdrawBtn = document.getElementById("withdrawBtn");
  const refundBtn = document.getElementById("refundBtn");
  const projectNameEl = document.getElementById("projectName");
  const descriptionEl = document.getElementById("description");
  const goalEl = document.getElementById("goal");
  const totalFundsEl = document.getElementById("totalFunds");
  const ownerEl = document.getElementById("owner");
  const amountInput = document.getElementById("amount");
  const progressFill = document.getElementById("progress");
  const donationsList = document.getElementById("donationsList");

  let provider, signer, contract;

  connectBtn.onclick = async () => {
    if (!window.ethereum) { alert("Установите MetaMask!"); return; }
    try {
      provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      signer = await provider.getSigner();
      contract = new ethers.Contract(contractAddress, abi, signer);
      const account = await signer.getAddress();
      connectBtn.innerText = "Подключено: " + account.slice(0,6) + "...";
      await loadContractData();
    } catch (err) { console.error(err); alert("Ошибка подключения: " + err.message); }
  };

  async function loadContractData() {
    if (!contract) return;
    try {
      const name = await contract.projectName();
      const desc = await contract.description();
      const goal = await contract.goal();
      const total = await contract.totalFunds();
      const owner = await contract.owner();
      projectNameEl.textContent = name;
      descriptionEl.textContent = desc;
      goalEl.textContent = ethers.formatEther(goal);
      totalFundsEl.textContent = ethers.formatEther(total);
      ownerEl.textContent = owner;

      const progressPercent = Math.min(100, Number(ethers.formatEther(total)) / Number(ethers.formatEther(goal)) * 100);
      progressFill.style.width = progressPercent + "%";

      donationsList.innerHTML = "";
      const donorCount = await contract.donorCount();
      for (let i = 0; i < donorCount; i++) {
        const d = await contract.donors(i);
        if (Number(d.amount) > 0) {
          const li = document.createElement("li");
          li.textContent = `${d.donor}: ${ethers.formatEther(d.amount)} ETH`;
          donationsList.appendChild(li);
        }
      }
    } catch (err) {
      console.error("Ошибка загрузки данных:", err);
      alert("Ошибка загрузки данных контракта: " + err.message);
    }
  }

  fundBtn.onclick = async () => {
    if (!contract) return alert("Сначала подключите MetaMask!");
    const ethAmount = amountInput.value;
    if (!ethAmount || Number(ethAmount) <= 0) return alert("Введите корректное количество ETH");
    try {
      const tx = await contract.fund({ value: ethers.parseEther(ethAmount) });
      await tx.wait(); // Ждем подтверждения транзакции
      await loadContractData();
      amountInput.value = ''; // Очищаем поле ввода
    }
    catch (err) {
      console.error(err);
      alert("Ошибка пожертвования: " + err.message);
    }
  };

  withdrawBtn.onclick = async () => {
    if (!contract) return alert("Сначала подключите MetaMask!");
    try {
      const tx = await contract.withdraw();
      await tx.wait();
      await loadContractData();
    } catch (err) {
      console.error(err);
      alert("Ошибка вывода: " + err.message);
    }
  };

  refundBtn.onclick = async () => {
    if (!contract) return alert("Сначала подключите MetaMask!");
    try {
      const tx = await contract.refund();
      await tx.wait();
      await loadContractData();
    } catch (err) {
      console.error(err);
      alert("Ошибка возврата: " + err.message);
    }
  };
});