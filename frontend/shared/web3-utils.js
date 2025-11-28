// Web3 Utilities - MetaMask connection and contract interaction helpers
import { CONTRACT_ADDRESS, CONTRACT_ABI, SEPOLIA_CHAIN_ID } from './contract-config.js';

let provider = null;
let signer = null;
let contract = null;
let userAddress = null;

// Check if MetaMask is installed
export function isMetaMaskInstalled() {
  return typeof window.ethereum !== 'undefined';
}

// Connect to MetaMask
export async function connectWallet() {
  if (!isMetaMaskInstalled()) {
    throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
  }

  try {
    // Request account access
    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();
    userAddress = await signer.getAddress();

    // Check if on correct network
    const network = await provider.getNetwork();
    if (network.chainId !== 11155111n) {
      await switchToSepolia();
    }

    // Connect to contract
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

    return {
      address: userAddress,
      provider,
      signer,
      contract
    };
  } catch (error) {
    console.error('Error connecting wallet:', error);
    throw error;
  }
}

// Switch to Sepolia network
export async function switchToSepolia() {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: SEPOLIA_CHAIN_ID }],
    });
  } catch (error) {
    // If network doesn't exist, add it
    if (error.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: SEPOLIA_CHAIN_ID,
          chainName: 'Sepolia Testnet',
          nativeCurrency: {
            name: 'SepoliaETH',
            symbol: 'ETH',
            decimals: 18
          },
          rpcUrls: ['https://sepolia.infura.io/v3/'],
          blockExplorerUrls: ['https://sepolia.etherscan.io']
        }]
      });
    } else {
      throw error;
    }
  }
}

// Get current wallet connection status
export function getWalletStatus() {
  return {
    connected: !!userAddress,
    address: userAddress,
    contract: contract
  };
}

// Get user's ETH balance
export async function getBalance(address) {
  if (!provider) {
    throw new Error('Wallet not connected');
  }
  const balance = await provider.getBalance(address);
  return ethers.formatEther(balance);
}

// Check if user is contract owner
export async function isOwner(address) {
  if (!contract) {
    throw new Error('Contract not initialized');
  }
  const owner = await contract.owner();
  return owner.toLowerCase() === address.toLowerCase();
}

// Check if address is a registered institution
export async function isInstitution(address) {
  if (!contract) {
    throw new Error('Contract not initialized');
  }
  return await contract.isInstitution(address);
}

// Get institution details
export async function getInstitution(address) {
  if (!contract) {
    throw new Error('Contract not initialized');
  }
  const [name, metadataURI, registered] = await contract.getInstitution(address);
  return { name, metadataURI, registered };
}

// Register a new institution (owner only)
export async function registerInstitution(institutionAddress, name, metadataURI) {
  if (!contract) {
    throw new Error('Contract not initialized');
  }
  const tx = await contract.registerInstitution(institutionAddress, name, metadataURI);
  const receipt = await tx.wait();
  return {
    transactionHash: tx.hash,
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed.toString()
  };
}

// Update institution details (owner only)
export async function updateInstitution(institutionAddress, name, metadataURI) {
  if (!contract) {
    throw new Error('Contract not initialized');
  }
  const tx = await contract.updateInstitution(institutionAddress, name, metadataURI);
  const receipt = await tx.wait();
  return {
    transactionHash: tx.hash,
    blockNumber: receipt.blockNumber
  };
}

// Deregister an institution (owner only)
export async function deregisterInstitution(institutionAddress) {
  if (!contract) {
    throw new Error('Contract not initialized');
  }
  const tx = await contract.deregisterInstitution(institutionAddress);
  const receipt = await tx.wait();
  return {
    transactionHash: tx.hash,
    blockNumber: receipt.blockNumber
  };
}

// Issue a certificate (institution only)
export async function issueCertificate(certHash, studentId, ipfsCID = "") {
  if (!contract) {
    throw new Error('Contract not initialized');
  }
  const tx = await contract.issueCertificate(certHash, studentId, ipfsCID);
  const receipt = await tx.wait();
  return {
    transactionHash: tx.hash,
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed.toString()
  };
}

// Revoke a certificate (issuer only)
export async function revokeCertificate(certHash, reason) {
  if (!contract) {
    throw new Error('Contract not initialized');
  }
  const tx = await contract.revokeCertificate(certHash, reason);
  const receipt = await tx.wait();
  return {
    transactionHash: tx.hash,
    blockNumber: receipt.blockNumber
  };
}

// Verify a certificate (public - no wallet needed)
export async function verifyCertificate(certHash) {
  // Create read-only provider for verification
  const readProvider = new ethers.JsonRpcProvider('https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID_HERE');
  const readContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, readProvider);
  
  const [exists, valid, issuer, studentId, issuedAt, ipfsCID] = await readContract.verifyCertificate(certHash);
  
  return {
    exists,
    valid,
    issuer,
    studentId,
    issuedAt: issuedAt.toString(),
    ipfsCID
  };
}

// Generate SHA-256 hash from file
export async function generateFileHash(file) {
  const arrayBuffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return '0x' + hashHex;
}

// Generate student ID hash
export function generateStudentIdHash(studentId) {
  return ethers.keccak256(ethers.toUtf8Bytes(studentId));
}

// Format address for display (0x1234...5678)
export function formatAddress(address) {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// Format date from timestamp
export function formatDate(timestamp) {
  const date = new Date(parseInt(timestamp) * 1000);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Listen for account changes
export function onAccountsChanged(callback) {
  if (window.ethereum) {
    window.ethereum.on('accountsChanged', (accounts) => {
      if (accounts.length === 0) {
        // User disconnected
        userAddress = null;
        contract = null;
        callback(null);
      } else {
        // User switched accounts
        connectWallet().then(() => callback(accounts[0]));
      }
    });
  }
}

// Listen for network changes
export function onChainChanged(callback) {
  if (window.ethereum) {
    window.ethereum.on('chainChanged', (chainId) => {
      callback(chainId);
      // Reload page on network change (recommended by MetaMask)
      window.location.reload();
    });
  }
}

// Get Etherscan link for transaction
export function getEtherscanLink(txHash) {
  return `https://sepolia.etherscan.io/tx/${txHash}`;
}

// Get Etherscan link for address
export function getEtherscanAddressLink(address) {
  return `https://sepolia.etherscan.io/address/${address}`;
}

export default {
  isMetaMaskInstalled,
  connectWallet,
  switchToSepolia,
  getWalletStatus,
  getBalance,
  isOwner,
  isInstitution,
  getInstitution,
  registerInstitution,
  updateInstitution,
  deregisterInstitution,
  issueCertificate,
  revokeCertificate,
  verifyCertificate,
  generateFileHash,
  generateStudentIdHash,
  formatAddress,
  formatDate,
  onAccountsChanged,
  onChainChanged,
  getEtherscanLink,
  getEtherscanAddressLink
};
