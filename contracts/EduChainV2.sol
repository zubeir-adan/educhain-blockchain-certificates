// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// @title EduChain V2 - Certificate registry for academic credentials
/// @author EduChain Team
/// @notice Enhanced version with direct student ADDRESS support (not hashed)
/// @dev All original functionality preserved + student address type changed from bytes32 to address

contract EduChainV2 {
    // -----------------------
    // Ownership & Access
    // -----------------------
    address public owner;

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    modifier onlyRegisteredInstitution() {
        require(institutions[msg.sender].isRegistered, "Not registered institution");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    // -----------------------
    // Institution management - UNCHANGED from V1
    // -----------------------
    struct Institution {
        string name;         // human-readable name
        string metadataURI;  // optional off-chain metadata (IPFS / URL)
        bool isRegistered;
    }

    mapping(address => Institution) public institutions;

    event InstitutionRegistered(address indexed institution, string name, string metadataURI, uint256 timestamp);
    event InstitutionUpdated(address indexed institution, string name, string metadataURI, uint256 timestamp);
    event InstitutionDeregistered(address indexed institution, uint256 timestamp);

    /// @notice Register a new institution (admin action)
    function registerInstitution(address institutionAddr, string calldata name, string calldata metadataURI) external onlyOwner {
        require(institutionAddr != address(0), "Invalid address");
        Institution storage inst = institutions[institutionAddr];
        require(!inst.isRegistered, "Already registered");
        inst.name = name;
        inst.metadataURI = metadataURI;
        inst.isRegistered = true;

        emit InstitutionRegistered(institutionAddr, name, metadataURI, block.timestamp);
    }

    /// @notice Update institution metadata (admin action)
    function updateInstitution(address institutionAddr, string calldata name, string calldata metadataURI) external onlyOwner {
        require(institutionAddr != address(0), "Invalid address");
        Institution storage inst = institutions[institutionAddr];
        require(inst.isRegistered, "Not registered");
        inst.name = name;
        inst.metadataURI = metadataURI;

        emit InstitutionUpdated(institutionAddr, name, metadataURI, block.timestamp);
    }

    /// @notice Deregister an institution (admin action)
    function deregisterInstitution(address institutionAddr) external onlyOwner {
        require(institutionAddr != address(0), "Invalid address");
        Institution storage inst = institutions[institutionAddr];
        require(inst.isRegistered, "Not registered");
        inst.isRegistered = false;
        // Keep name/metadata intact for historical traceability

        emit InstitutionDeregistered(institutionAddr, block.timestamp);
    }

    // -----------------------
    // Certificate data - UPDATED: studentId changed to studentAddress
    // -----------------------
    struct Certificate {
        address issuer;           // institution wallet address
        address studentAddress;   // CHANGED: student's wallet address (was bytes32 studentId)
        uint256 issuedAt;         // block timestamp
        bool valid;               // revocation flag
        string ipfsCID;           // optional: IPFS CID or URL (Firebase Storage URL)
    }

    // mapping from certificate fingerprint (hash) to certificate info
    mapping(bytes32 => Certificate) private certificates;

    event CertificateIssued(
        bytes32 indexed certHash, 
        address indexed issuer, 
        address indexed studentAddress,  // CHANGED: address instead of bytes32
        uint256 issuedAt, 
        string ipfsCID
    );
    
    event CertificateRevoked(
        bytes32 indexed certHash, 
        address indexed issuer, 
        uint256 revokedAt, 
        string reason
    );

    // -----------------------
    // Core functions - UPDATED SIGNATURE
    // -----------------------

    /// @notice Issue a certificate anchor on-chain
    /// @param certHash SHA-256 hash of the certificate PDF (consistent algorithm)
    /// @param studentAddress Student's blockchain wallet address (CHANGED from bytes32 studentId)
    /// @param ipfsCID optional IPFS CID or Firebase Storage URL for off-chain storage
    function issueCertificate(
        bytes32 certHash, 
        address studentAddress,  // CHANGED: address type instead of bytes32
        string calldata ipfsCID
    ) external onlyRegisteredInstitution {
        require(certHash != bytes32(0), "Invalid cert hash");
        require(studentAddress != address(0), "Invalid student address");  // NEW validation
        Certificate storage existing = certificates[certHash];
        require(existing.issuedAt == 0, "Certificate already exists");

        certificates[certHash] = Certificate({
            issuer: msg.sender,
            studentAddress: studentAddress,  // CHANGED: direct address storage
            issuedAt: block.timestamp,
            valid: true,
            ipfsCID: ipfsCID
        });

        emit CertificateIssued(certHash, msg.sender, studentAddress, block.timestamp, ipfsCID);
    }

    /// @notice Revoke a certificate (only issuer who created it can revoke)
    /// @param certHash certificate hash to revoke
    /// @param reason optional text about why it was revoked
    function revokeCertificate(bytes32 certHash, string calldata reason) external {
        Certificate storage cert = certificates[certHash];
        require(cert.issuedAt != 0, "Certificate not found");
        require(cert.issuer == msg.sender, "Only issuer can revoke");
        require(cert.valid == true, "Already revoked");

        cert.valid = false;
        emit CertificateRevoked(certHash, msg.sender, block.timestamp, reason);
    }

    /// @notice Verify certificate existence and metadata
    /// @param certHash the certificate fingerprint to check
    /// @return exists whether cert exists
    /// @return valid whether it is currently valid (not revoked)
    /// @return issuer address of issuing institution
    /// @return studentAddress student's wallet address (CHANGED from bytes32 studentId)
    /// @return issuedAt issuance timestamp
    /// @return ipfsCID optional off-chain pointer
    function verifyCertificate(bytes32 certHash)
        external
        view
        returns (
            bool exists,
            bool valid,
            address issuer,
            address studentAddress,  // CHANGED: returns address instead of bytes32
            uint256 issuedAt,
            string memory ipfsCID
        )
    {
        Certificate storage cert = certificates[certHash];
        if (cert.issuedAt == 0) {
            return (false, false, address(0), address(0), 0, "");
        }
        return (true, cert.valid, cert.issuer, cert.studentAddress, cert.issuedAt, cert.ipfsCID);
    }

    // -----------------------
    // Utility & admin helpers - UNCHANGED from V1
    // -----------------------

    /// @notice Check if an address is registered as an institution
    function isInstitution(address addr) external view returns (bool) {
        return institutions[addr].isRegistered;
    }

    /// @notice Get institution metadata
    function getInstitution(address addr) external view returns (string memory name, string memory metadataURI, bool registered) {
        Institution storage inst = institutions[addr];
        return (inst.name, inst.metadataURI, inst.isRegistered);
    }

    /// @notice Emergency transfer of ownership (admin)
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Invalid owner");
        owner = newOwner;
    }

    // -----------------------
    // Design decisions and notes
    // -----------------------
    // CHANGES FROM V1:
    // 1. studentId (bytes32) → studentAddress (address) for direct wallet verification
    // 2. Event signature updated to emit address instead of bytes32
    // 3. Added validation for address(0) in issueCertificate
    //
    // PRESERVED FROM V1:
    // ✓ All institution management functions
    // ✓ All access control (onlyOwner, onlyRegisteredInstitution)
    // ✓ Certificate revocation mechanism
    // ✓ Historical data preservation (deregister keeps name/metadata)
    // ✓ Gas optimization patterns
    // ✓ Event emissions for off-chain indexing
    // ✓ Minimal on-chain storage
    //
    // BENEFITS OF V2:
    // - Direct student address verification (no hashing needed)
    // - Cleaner verification logic in frontend
    // - Better integration with Web3 wallets
    // - Matches real-world use case: institution enters student's wallet address
}
