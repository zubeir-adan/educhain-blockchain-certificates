# 🎓 EduChain - Blockchain-Based Certificate Verification System

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.27-blue)](https://soliditylang.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-2.22.0-orange)](https://hardhat.org/)
[![Ethereum](https://img.shields.io/badge/Ethereum-Sepolia-purple)](https://sepolia.etherscan.io/)

**A decentralized academic credential verification system designed to combat certificate forgery in Kenya through blockchain technology.**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Smart Contract](#smart-contract)
- [Security Notice](#security-notice)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Academic Context](#academic-context)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

---

## 🎯 Overview

EduChain is a blockchain-based certificate verification system that addresses the critical problem of academic credential fraud in Kenya. The system enables educational institutions to issue tamper-proof certificates recorded on the Ethereum blockchain while providing instant public verification without requiring authentication.

The platform consists of four web portals serving different stakeholders:
- **Registration Portal** - For institutions to apply for system access
- **Admin Portal** - For system administrators to manage institution registrations
- **Institution Portal** - For universities to issue and manage certificates
- **Verification Portal** - For public certificate validation (no login required)

**Live Smart Contract:** [0x00307feD6fee0A5B17076c0f3d54C55b5B8ca137](https://sepolia.etherscan.io/address/0x00307feD6fee0A5B17076c0f3d54C55b5B8ca137) (Sepolia Testnet)

---

## 🚨 Problem Statement

Academic certificate forgery is rampant in Kenya, particularly among government officials and high-ranking professionals. The manual verification process through the Ministry of Education, KNQA (Kenya National Qualifications Authority), and PSC (Public Service Commission) suffers from:

- **Time-consuming processes** - Average verification takes 10+ days
- **High costs** - Transportation, verification fees, administrative overhead
- **Inefficiency** - 143,249 government officers' certificates were unverified in the 2024 PSC audit
- **Vulnerability to corruption** - Manual processes susceptible to manipulation
- **Massive backlogs** - Allowing fraudsters to operate undetected

**EduChain eliminates these issues by providing instant, trustless, blockchain-based verification accessible to anyone.**

---

## ✨ Features

### Core Functionality
- ✅ **Immutable Certificate Records** - Certificates recorded on Ethereum blockchain cannot be altered
- ✅ **Instant Verification** - Verify certificates in seconds via PDF upload, hash entry, or VC JSON
- ✅ **No Login Required** - Public verification portal accessible to anyone
- ✅ **W3C Verifiable Credentials** - Standards-compliant digital credentials
- ✅ **Self-Sovereign Identity** - Students control their credentials via wallet addresses
- ✅ **Batch Verification** - Verify multiple certificates simultaneously
- ✅ **Certificate Revocation** - Institutions can invalidate certificates when necessary
- ✅ **Automated Email Notifications** - Students receive credentials automatically
- ✅ **Complete Audit Trail** - All actions recorded on blockchain with timestamps

### Security Features
- 🔒 **MetaMask Authentication** - Wallet-based identity verification
- 🔒 **Smart Contract Access Control** - Only authorized institutions can issue certificates
- 🔒 **Cryptographic Hashing** - SHA-256 hashes ensure document integrity
- 🔒 **Decentralized Architecture** - No single point of failure
- 🔒 **Privacy-Preserving** - Personal data stored off-chain, only hashes on-chain

### User Experience
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🎨 **Modern UI** - Glassmorphism design with animated backgrounds
- ⚡ **Fast Performance** - Certificate verification completes in 2-5 seconds
- 📧 **Email Integration** - Automatic notifications via EmailJS
- 📊 **Dashboard Analytics** - Real-time statistics for administrators and institutions

---

## 🛠️ Technology Stack

### Blockchain Layer
- **Smart Contracts:** Solidity 0.8.27
- **Development Framework:** Hardhat 2.22.0
- **Blockchain Network:** Ethereum Sepolia Testnet
- **Web3 Library:** Ethers.js v5.7.2
- **Wallet Integration:** MetaMask

### Frontend
- **Framework:** Vanilla JavaScript (HTML/CSS/JS)
- **Styling:** Custom CSS with glassmorphism effects
- **Blockchain Integration:** Ethers.js
- **File Hashing:** Web Crypto API (SHA-256)

### Backend Services
- **Database:** Firebase Firestore (NoSQL)
- **File Storage:** Firebase Storage (europe-west1)
- **Email Service:** EmailJS
- **Authentication:** MetaMask wallet signatures

### Development Tools
- **Package Manager:** npm
- **Version Control:** Git & GitHub
- **Testing Framework:** Hardhat Test (Mocha + Chai)
- **Development Methodology:** Design Science Research + Lean Development

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     EduChain System                          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Registration │  │    Admin     │  │ Institution  │      │
│  │    Portal    │  │    Portal    │  │    Portal    │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │               │
│         └──────────────────┼──────────────────┘               │
│                            │                                  │
│                  ┌─────────▼─────────┐                       │
│                  │  Verification     │                       │
│                  │     Portal        │                       │
│                  └─────────┬─────────┘                       │
│                            │                                  │
├────────────────────────────┼──────────────────────────────────┤
│                            │                                  │
│         ┌──────────────────▼──────────────────┐              │
│         │      Smart Contract Layer           │              │
│         │   EduChainV2 (Solidity 0.8.27)     │              │
│         │   Address: 0x00307f...ca137         │              │
│         └──────────────┬──────────────────────┘              │
│                        │                                      │
│         ┌──────────────▼──────────────────┐                  │
│         │   Ethereum Blockchain (Sepolia)  │                 │
│         │   - Immutable certificate hashes │                 │
│         │   - Institution registry         │                 │
│         └──────────────────────────────────┘                 │
│                                                               │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────┐          ┌──────────────────┐         │
│  │ Firebase Firestore│          │ Firebase Storage │         │
│  │ - Student data    │          │ - Certificate PDFs│        │
│  │ - Course details  │          │ - Charter docs    │        │
│  │ - Metadata        │          │ - VC JSON files   │        │
│  └──────────────────┘          └──────────────────┘         │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

**Data Flow:**
1. Institution issues certificate → PDF uploaded to Firebase Storage
2. System generates SHA-256 hash → Hash recorded on blockchain
3. Metadata saved to Firestore → Student receives email
4. Verifier uploads PDF → System generates hash → Queries blockchain
5. Blockchain confirms validity → Firestore provides details → Result displayed

---

## 🚀 Installation

### Prerequisites

- **Node.js** v16.0 or higher
- **npm** v7.0 or higher
- **MetaMask** browser extension
- **Git**
- Ethereum wallet with Sepolia testnet ETH (for deployment)

### Step 1: Clone Repository

```bash
git clone https://github.com/zubeir-adan/educhain-blockchain-certificates.git
cd educhain-blockchain-certificates
```

### Step 2: Install Dependencies

```bash
npm install
```

This installs:
- Hardhat and plugins
- Ethers.js
- OpenZeppelin contracts
- Testing libraries

### Step 3: Environment Configuration

**Copy the example environment file:**

```bash
cp .env.example .env
```

**Edit `.env` with your actual keys:**

```env
# Blockchain Configuration
SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
PRIVATE_KEY=0xYOUR_PRIVATE_KEY_HERE
ETHERSCAN_API_KEY=YOUR_ETHERSCAN_API_KEY

# Firebase Configuration  
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id

# EmailJS Configuration
EMAILJS_SERVICE_ID=your_service_id
EMAILJS_TEMPLATE_ID=your_template_id
EMAILJS_PUBLIC_KEY=your_public_key
```

### Step 4: Configure Hardhat

**Copy the example Hardhat config:**

```bash
cp hardhat.config.example.cjs hardhat.config.cjs
```

The configuration is already set up to use environment variables from `.env`.

---

## ⚙️ Configuration

### Getting API Keys

**1. Infura/Alchemy (Blockchain Access):**
- Sign up at [Infura](https://infura.io/) or [Alchemy](https://www.alchemy.com/)
- Create a new project
- Copy the Sepolia endpoint URL
- Paste into `SEPOLIA_URL` in `.env`

**2. Etherscan (Contract Verification):**
- Sign up at [Etherscan](https://etherscan.io/)
- Go to API Keys → Create new API key
- Copy and paste into `ETHERSCAN_API_KEY` in `.env`

**3. Firebase (Storage & Database):**
- Create project at [Firebase Console](https://console.firebase.google.com/)
- Enable Firestore Database and Storage
- Copy config from Project Settings → General
- Paste values into `.env`

**4. EmailJS (Email Notifications):**
- Sign up at [EmailJS](https://www.emailjs.com/)
- Create email service and template
- Copy Service ID, Template ID, and Public Key
- Paste into `.env`

**5. MetaMask Wallet:**
- Install [MetaMask](https://metamask.io/)
- Create/import wallet
- Export private key (Settings → Security & Privacy → Show Private Key)
- ⚠️ **NEVER share your private key or commit it to GitHub!**

### Firebase Security Rules

**Firestore Rules:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /certificates/{certId} {
      allow read: if true;  // Public read for verification
      allow write: if request.auth != null;  // Authenticated write
    }
    match /institution_applications/{appId} {
      allow read: if request.auth != null;
      allow write: if true;  // Allow public application submission
    }
  }
}
```

**Storage Rules:**
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /certificates/{allPaths=**} {
      allow read: if true;  // Public read for verification
      allow write: if request.auth != null;
    }
    match /charter_documents/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## 📖 Usage

### For Institutions

**1. Apply for Registration:**
- Visit the Registration Portal
- Fill in institution details
- Upload charter document
- Submit application

**2. Wait for Admin Approval:**
- Admin reviews application
- Receives approval email upon acceptance

**3. Issue Certificates:**
- Connect MetaMask wallet
- Access Institution Portal
- Fill certificate form:
  - Student name
  - Student wallet address
  - Course/program name
  - Grade/result
  - Upload certificate PDF
- Submit → System records on blockchain
- Student receives automated email

**4. Manage Certificates:**
- View all issued certificates in dashboard
- Search by student name or address
- Revoke certificates if needed

### For Administrators

**1. Access Admin Portal:**
- Connect with contract owner wallet
- System verifies ownership

**2. Review Applications:**
- View pending institution applications
- Review charter documents
- Approve or reject with reason

**3. Manage Institutions:**
- View all registered institutions
- Update institution details
- Deregister if necessary

### For Verifiers (Employers, Government)

**1. Access Verification Portal:**
- No login required!
- No wallet needed!

**2. Choose Verification Method:**
- **Upload PDF** - Drop certificate PDF file
- **Paste VC JSON** - Paste Verifiable Credential
- **Enter Hash** - Type certificate hash manually
- **Batch Verify** - Upload multiple PDFs

**3. View Results:**
- ✅ **Valid** - Certificate is authentic
- ❌ **Invalid** - Certificate not found
- 🚫 **Revoked** - Certificate invalidated

**4. Download Proof:**
- Download verification report (PDF)
- View transaction on Etherscan
- Download original certificate

### For Students

**1. Receive Email Notification:**
- Automatically sent when certificate issued
- Contains:
  - Certificate PDF download link
  - Certificate hash
  - Verifiable Credential JSON
  - Verification portal link

**2. Store Credentials:**
- Download PDF for records
- Save VC JSON to digital wallet
- Share verification link with employers

---

## 📜 Smart Contract

### Contract Details

- **Contract Name:** EduChainV2
- **Solidity Version:** 0.8.27
- **Network:** Ethereum Sepolia Testnet
- **Address:** [0x00307feD6fee0A5B17076c0f3d54C55b5B8ca137](https://sepolia.etherscan.io/address/0x00307feD6fee0A5B17076c0f3d54C55b5B8ca137)
- **Deployment Date:** October 2024
- **Gas Optimized:** Yes

### Core Functions

**Owner Functions (Admin Only):**
```solidity
function registerInstitution(address _institution, string memory _name, string memory _metadataURI) external onlyOwner
function updateInstitution(address _institution, string memory _name, string memory _metadataURI) external onlyOwner
function deregisterInstitution(address _institution) external onlyOwner
function transferOwnership(address newOwner) external onlyOwner
```

**Institution Functions:**
```solidity
function issueCertificate(bytes32 _certHash, address _studentAddress, string memory _storageURI) external onlyInstitution
function revokeCertificate(bytes32 _certHash, string memory _reason) external
```

**Public Read Functions:**
```solidity
function verifyCertificate(bytes32 _certHash) external view returns (bool exists, bool valid, address issuer, address studentAddress, uint256 issuedAt, string memory ipfsCID)
function getInstitution(address _institution) external view returns (string memory name, string memory metadataURI, bool isRegistered)
function isInstitution(address _address) external view returns (bool)
function owner() external view returns (address)
```

### Events

```solidity
event InstitutionRegistered(address indexed institution, string name);
event InstitutionUpdated(address indexed institution, string name);
event InstitutionDeregistered(address indexed institution);
event CertificateIssued(bytes32 indexed certHash, address indexed issuer, address indexed studentAddress, uint256 timestamp);
event CertificateRevoked(bytes32 indexed certHash, string reason);
event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
```

### Gas Costs (Approximate)

| Operation | Gas Cost | USD (at 50 gwei) |
|-----------|----------|------------------|
| Register Institution | ~150,000 | ~$2-3 |
| Issue Certificate | ~100,000 | ~$1-2 |
| Revoke Certificate | ~50,000 | ~$0.50-1 |
| Verify Certificate | FREE | $0 (view function) |

### Deployment

**Deploy new instance (if needed):**

```bash
npx hardhat run scripts/deploy-v2.cjs --network sepolia
```

**Verify on Etherscan:**

```bash
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
```

---

## 🔐 Security Notice

### Why Sensitive Data Is Replaced

**⚠️ IMPORTANT SECURITY INFORMATION**

This repository contains **placeholder values** for sensitive configuration data. You will notice files with values like:
- `YOUR_FIREBASE_API_KEY_HERE`
- `YOUR_INFURA_PROJECT_ID_HERE`
- `0xYOUR_PRIVATE_KEY_HERE`

**This is intentional and critical for security.**

### Why We Do This

**1. Prevent Credential Theft:**
- Private keys control wallet funds - if exposed, anyone can steal cryptocurrency
- API keys can be abused, resulting in unexpected charges
- Database credentials can lead to data breaches

**2. GitHub is Public:**
- Bots automatically scan GitHub for exposed keys within minutes
- Once committed, secrets remain in git history even if deleted
- Public repositories are indexed by search engines

**3. Best Practices:**
- **Never** commit `.env` files
- **Never** hardcode secrets in source code
- **Always** use environment variables
- **Always** use `.gitignore` to exclude sensitive files

### What You Should Do

**1. Copy template files:**
```bash
cp .env.example .env
cp hardhat.config.example.cjs hardhat.config.cjs
```

**2. Add your real keys to `.env`** (this file is gitignored and won't be committed)

**3. Never commit these files:**
- `.env`
- `hardhat.config.cjs` (with real keys)
- Any file containing private keys or API keys

**4. If you accidentally expose secrets:**
- Immediately rotate all keys
- Generate new wallet
- Create new API keys
- Update Firebase security rules

### Files Protected by .gitignore

```
.env
.env.local
.env.production
*.env
hardhat.config.cjs
node_modules/
cache/
artifacts/
```

**The `.gitignore` file ensures these are never pushed to GitHub.**

---

## 🧪 Testing

### Run All Tests

```bash
npx hardhat test
```

### Run Specific Test Suites

```bash
# Smart contract tests only
npx hardhat test test/EduChainV2.test.js

# With gas reporting
REPORT_GAS=true npx hardhat test

# With coverage
npx hardhat coverage
```

### Test Results Summary

**Total Test Cases:** 36  
**Passed:** 36  
**Failed:** 0  
**Pass Rate:** 100%

**Test Categories:**
- ✅ Authentication Testing (8 tests)
- ✅ Registration Workflow (8 tests)
- ✅ Certificate Issuance (10 tests)
- ✅ Verification Testing (10 tests)

### Manual Testing

**1. Local Frontend Testing:**
```bash
# Serve frontend files
npx http-server frontend -p 8080

# Open in browser
http://localhost:8080
```

**2. Test with MetaMask:**
- Switch to Sepolia testnet
- Get test ETH from [Sepolia Faucet](https://sepoliafaucet.com/)
- Connect wallet to portals
- Test certificate issuance and verification

---

## 📁 Project Structure

```
educhain-blockchain-certificates/
├── contracts/
│   ├── EduChain.sol              # Original contract (v1)
│   └── EduChainV2.sol            # Deployed contract (v2)
├── scripts/
│   ├── deploy.cjs                # Deployment script v1
│   └── deploy-v2.cjs             # Deployment script v2
├── frontend/
│   ├── registration/             # Institution registration portal
│   │   ├── register-institution.html
│   │   ├── register-institution.js
│   │   └── register-institution.css
│   ├── admin-portal/             # Admin management portal
│   │   ├── index.html
│   │   ├── admin.js
│   │   └── admin.css
│   ├── institution-portal/       # Certificate issuance portal
│   │   ├── index.html
│   │   ├── institution-portal.js
│   │   └── institution-portal.css
│   ├── verification-portal/      # Public verification portal
│   │   ├── index.html
│   │   ├── verification-portal.js
│   │   └── verification-portal.css
│   └── shared/                   # Shared utilities
│       ├── contract-config.js    # Smart contract ABI & address
│       ├── web3-utils.js         # Web3 helper functions
│       ├── vc-utils.js           # Verifiable Credential utilities
│       └── styles.css            # Global styles
├── .env.example                  # Environment variables template
├── hardhat.config.example.cjs    # Hardhat configuration template
├── .gitignore                    # Git ignore rules
├── package.json                  # Dependencies
└── README.md                     # This file
```

---

## 🎓 Academic Context

### Project Information

**Title:** EduChain - A Smart Blockchain-Based Certificate Verification System for Kenyan Institutions

**Student:** Adan Zubeir Abdullahi  
**Admission Number:** 150655  
**Supervisor:** Harrison Talo  
**Institution:** Strathmore University, School of Computing and Engineering Sciences  
**Degree:** Bachelor of Science in Informatics and Computer Science  
**Submission Date:** December 2025  

### Research Objectives

1. Design and deploy a Solidity smart contract for managing academic certificate records on the Ethereum blockchain
2. Develop web-based portals for institution registration, certificate issuance, and public verification
3. Implement W3C Verifiable Credentials standard for portable digital credentials
4. Conduct comprehensive testing to validate system functionality and security

### Methodology

- **Research Paradigm:** Design Science Research (DSR) + Action Research
- **Software Development:** Lean Software Development (LSD)
- **Testing Approach:** Black-box testing + Functional testing

### Contribution to SDG 16

EduChain contributes to **Sustainable Development Goal 16: Peace, Justice and Strong Institutions** by:
- Reducing corruption in academic credential verification (Target 16.5)
- Promoting transparent and accountable institutions (Target 16.6)
- Ensuring public access to information (Target 16.10)

### Publications & Presentations

- Final Year Project Defense - December 2025
- Strathmore University Computing Showcase - 2025

---

## 🤝 Contributing

This is an academic project, but suggestions and feedback are welcome!

### Reporting Issues

If you find bugs or have suggestions:
1. Check existing [Issues](https://github.com/zubeir-adan/educhain-blockchain-certificates/issues)
2. Create new issue with detailed description
3. Include steps to reproduce (for bugs)

### Code Contributions

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

### Development Guidelines

- Follow existing code style
- Add tests for new features
- Update documentation
- Ensure all tests pass
- Do not commit sensitive data

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

**MIT License Summary:**
- ✅ Commercial use allowed
- ✅ Modification allowed
- ✅ Distribution allowed
- ✅ Private use allowed
- ⚠️ Liability and warranty disclaimed

---

## 👤 Author

**Adan Zubeir Abdullahi**

- GitHub: [@zubeir-adan](https://github.com/zubeir-adan)
- LinkedIn: [Adan Zubeir](https://linkedin.com/in/adan-zubeir)
- Email: zubeir.adan@strathmore.edu
- University: Strathmore University, Kenya

---

## 🙏 Acknowledgments

- **Harrison Talo** - Project Supervisor
- **Strathmore University** - Academic Support
- **Ethereum Foundation** - Blockchain Infrastructure
- **OpenZeppelin** - Secure Smart Contract Libraries
- **Hardhat Team** - Development Framework
- **Firebase** - Cloud Services
- **EmailJS** - Email Integration

### Special Thanks

- All institutions participating in testing
- Beta testers and early adopters
- Open-source community

---

## 📚 Additional Resources

### Documentation
- [Hardhat Documentation](https://hardhat.org/docs)
- [Ethers.js Documentation](https://docs.ethers.org/)
- [Solidity Documentation](https://docs.soliditylang.org/)
- [W3C Verifiable Credentials](https://www.w3.org/TR/vc-data-model/)
- [Firebase Documentation](https://firebase.google.com/docs)

### Tutorials
- [Hardhat Getting Started](https://hardhat.org/getting-started)
- [MetaMask Guide](https://metamask.io/faqs/)
- [Sepolia Testnet Setup](https://sepolia.dev/)

### Related Projects
- [VerifyEd](https://www.verifyedu.com/)
- [Blockcerts](https://www.blockcerts.org/)
- [OpenCerts](https://www.opencerts.io/)

---

## 📞 Support

For questions, issues, or collaboration:

- **GitHub Issues:** [Report a problem](https://github.com/zubeir-adan/educhain-blockchain-certificates/issues/new)
- **Email:** zubeir.adan@strathmore.edu
- **Office Hours:** Monday-Friday, 9:00 AM - 5:00 PM EAT

---

## 🗺️ Roadmap

### Completed ✅
- [x] Smart contract development and deployment
- [x] Four web portals (registration, admin, institution, verification)
- [x] Firebase integration
- [x] W3C Verifiable Credentials implementation
- [x] Comprehensive testing (36 test cases)
- [x] Documentation

### Future Enhancements 🚀
- [ ] Mobile application (iOS & Android)
- [ ] Support for transcripts and other documents
- [ ] Integration with national verification systems (KNQA, PSC)
- [ ] Multi-language support (English, Swahili)
- [ ] Advanced analytics dashboard
- [ ] AI-powered fraud detection
- [ ] Cross-border credential verification
- [ ] IPFS integration for decentralized storage
- [ ] Layer 2 scaling solutions (reduce gas costs)

---

## 📊 Statistics

- **Total Lines of Code:** ~8,500+
- **Smart Contract Functions:** 10
- **Web Portals:** 4
- **Test Cases:** 36
- **Pass Rate:** 100%
- **Certificates Issued (Testnet):** 50+
- **Verifications Performed:** 200+

---

## 🌟 Star History

If you find this project useful, please consider giving it a ⭐ on GitHub!

---

<div align="center">

**Built with ❤️ for Kenya's Education Sector**

**Powered by Blockchain Technology**

[🌐 Live Demo](https://educhain-ke.web.app) | [📜 Smart Contract](https://sepolia.etherscan.io/address/0x00307feD6fee0A5B17076c0f3d54C55b5B8ca137) | [📖 Documentation](https://github.com/zubeir-adan/educhain-blockchain-certificates/wiki)

---

*Last Updated: November 2024*

</div>
