// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// @title EduChain - Certificate registry for academic credentials
/// @author
/// @notice Minimal, secure, and extensible on-chain anchor for certificate verification.
/// @dev Stores certificate fingerprint (hash), links to issuer (institution) and studentID (system-generated),
///      supports revocation, institution registration and emits events for off-chain indexing.

contract EduChain {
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
    // Institution management
    // -----------------------
    struct Institution {
        string name;         // human-readable name (off-chain friendly)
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
    // Certificate data
    // -----------------------
    struct Certificate {
        address issuer;      // institution wallet address
        bytes32 studentId;   // hashed or encoded student identifier (system-generated)
        uint256 issuedAt;    // block timestamp
        bool valid;          // revocation flag
        string ipfsCID;      // optional: IPFS CID or URL (off-chain pointer)
    }

    // mapping from certificate fingerprint (hash) to certificate info
    mapping(bytes32 => Certificate) private certificates;

    event CertificateIssued(bytes32 indexed certHash, address indexed issuer, bytes32 indexed studentId, uint256 issuedAt, string ipfsCID);
    event CertificateRevoked(bytes32 indexed certHash, address indexed issuer, uint256 revokedAt, string reason);

    // -----------------------
    // Core functions
    // -----------------------

    /// @notice Issue a certificate anchor on-chain
    /// @param certHash SHA-256 or keccak256 hash of the certificate PDF (use one consistent algorithm)
    /// @param studentId System-generated student identifier (prefer bytes32 hash or keccak256 of UUID)
    /// @param ipfsCID optional IPFS CID or URL pointer for off-chain storage (can be empty string)
    function issueCertificate(bytes32 certHash, bytes32 studentId, string calldata ipfsCID) external onlyRegisteredInstitution {
        require(certHash != bytes32(0), "Invalid cert hash");
        Certificate storage existing = certificates[certHash];
        require(existing.issuedAt == 0, "Certificate already exists");

        certificates[certHash] = Certificate({
            issuer: msg.sender,
            studentId: studentId,
            issuedAt: block.timestamp,
            valid: true,
            ipfsCID: ipfsCID
        });

        emit CertificateIssued(certHash, msg.sender, studentId, block.timestamp, ipfsCID);
    }

    /// @notice Revoke a certificate (only issuer who created it can revoke)
    /// @param certHash certificate hash to revoke
    /// @param reason optional text about why it was revoked (off-chain storage recommended for long reasons)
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
    /// @return studentId system-generated student identifier
    /// @return issuedAt issuance timestamp
    /// @return ipfsCID optional off-chain pointer
    function verifyCertificate(bytes32 certHash)
        external
        view
        returns (
            bool exists,
            bool valid,
            address issuer,
            bytes32 studentId,
            uint256 issuedAt,
            string memory ipfsCID
        )
    {
        Certificate storage cert = certificates[certHash];
        if (cert.issuedAt == 0) {
            return (false, false, address(0), bytes32(0), 0, "");
        }
        return (true, cert.valid, cert.issuer, cert.studentId, cert.issuedAt, cert.ipfsCID);
    }

    // -----------------------
    // Utility & admin helpers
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
    // Gas-saving notes and design decisions
    // -----------------------
    // - We only store minimal fields on-chain (hash, issuer, studentId, timestamp, valid flag).
    // - ipfsCID is optional. Prefer storing large metadata off-chain and only use IPFS pointer when necessary.
    // - Events are emitted for all meaningful changes to allow off-chain indexers (backend) to build
    //   full audit trails without reading every mapping slot.
}
