// Verifiable Credential Generator
// Creates W3C-compliant JSON credentials for certificates

export function generateVerifiableCredential(certificateData) {
  const {
    certHash,
    studentName,
    studentAddress,
    courseName,
    grade,
    issueDate,
    institutionName,
    institutionAddress,
    pdfUrl,
    transactionHash,
    blockNumber
  } = certificateData;

  const vc = {
    "@context": [
      "https://www.w3.org/2018/credentials/v1",
      "https://www.w3.org/2018/credentials/examples/v1"
    ],
    "id": `urn:uuid:${generateUUID()}`,
    "type": ["VerifiableCredential", "AcademicCredential"],
    "issuer": {
      "id": `did:ethr:sepolia:${institutionAddress}`,
      "name": institutionName,
      "type": "EducationalInstitution"
    },
    "issuanceDate": new Date(issueDate).toISOString(),
    "credentialSubject": {
      "id": `did:ethr:sepolia:${studentAddress}`,
      "name": studentName,
      "walletAddress": studentAddress,
      "achievement": {
        "type": "Course",
        "name": courseName,
        "grade": grade,
        "issueDate": issueDate
      }
    },
    "proof": {
      "type": "EthereumBlockchainProof",
      "created": new Date().toISOString(),
      "proofPurpose": "assertionMethod",
      "verificationMethod": `did:ethr:sepolia:${institutionAddress}#controller`,
      "blockchainAnchor": {
        "network": "Sepolia",
        "contractAddress": "0xe2874C21750DF4E226DaaAFbDA86E95eA7Db4e9F",
        "transactionHash": transactionHash,
        "blockNumber": blockNumber,
        "certificateHash": certHash
      },
      "certificateDetails": {
        "pdfHash": certHash,
        "pdfUrl": pdfUrl,
        "hashAlgorithm": "SHA-256"
      }
    },
    "metadata": {
      "generatedAt": new Date().toISOString(),
      "version": "1.0",
      "platform": "EduChain"
    }
  };

  return vc;
}

// Generate UUID for credential ID
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Validate Verifiable Credential structure
export function validateVC(vc) {
  try {
    // Check required fields
    if (!vc['@context'] || !Array.isArray(vc['@context'])) {
      return { valid: false, error: '@context is required and must be an array' };
    }
    
    if (!vc.type || !Array.isArray(vc.type) || !vc.type.includes('VerifiableCredential')) {
      return { valid: false, error: 'type must include VerifiableCredential' };
    }
    
    if (!vc.issuer || !vc.issuer.id) {
      return { valid: false, error: 'issuer.id is required' };
    }
    
    if (!vc.credentialSubject) {
      return { valid: false, error: 'credentialSubject is required' };
    }
    
    if (!vc.proof || !vc.proof.blockchainAnchor) {
      return { valid: false, error: 'blockchain proof is required' };
    }
    
    if (!vc.proof.blockchainAnchor.certificateHash) {
      return { valid: false, error: 'certificateHash in proof is required' };
    }
    
    return { valid: true };
  } catch (error) {
    return { valid: false, error: error.message };
  }
}

// Extract certificate hash from VC
export function extractCertHashFromVC(vc) {
  try {
    if (!vc.proof || !vc.proof.blockchainAnchor) {
      throw new Error('Invalid VC structure: missing proof.blockchainAnchor');
    }
    
    return vc.proof.blockchainAnchor.certificateHash;
  } catch (error) {
    throw new Error(`Failed to extract certificate hash: ${error.message}`);
  }
}

// Extract student address from VC
export function extractStudentAddressFromVC(vc) {
  try {
    if (!vc.credentialSubject) {
      throw new Error('Invalid VC structure: missing credentialSubject');
    }
    
    // Try to extract from walletAddress field
    if (vc.credentialSubject.walletAddress) {
      return vc.credentialSubject.walletAddress;
    }
    
    // Try to extract from DID
    if (vc.credentialSubject.id && vc.credentialSubject.id.includes('did:ethr:')) {
      const parts = vc.credentialSubject.id.split(':');
      return parts[parts.length - 1]; // Last part is the address
    }
    
    throw new Error('No student address found in VC');
  } catch (error) {
    throw new Error(`Failed to extract student address: ${error.message}`);
  }
}

// Pretty print JSON VC
export function formatVC(vc) {
  return JSON.stringify(vc, null, 2);
}

// Example VC for testing
export const EXAMPLE_VC = {
  "@context": [
    "https://www.w3.org/2018/credentials/v1"
  ],
  "id": "urn:uuid:12345678-1234-5678-1234-567812345678",
  "type": ["VerifiableCredential", "AcademicCredential"],
  "issuer": {
    "id": "did:ethr:sepolia:0x854910912D1d15D3c829C378625a32181d34056F",
    "name": "Test University",
    "type": "EducationalInstitution"
  },
  "issuanceDate": "2025-10-30T00:00:00Z",
  "credentialSubject": {
    "id": "did:ethr:sepolia:0x123456789abcdef123456789abcdef123456789a",
    "name": "John Doe",
    "walletAddress": "0x123456789abcdef123456789abcdef123456789a",
    "achievement": {
      "type": "Course",
      "name": "Blockchain Development",
      "grade": "A"
    }
  },
  "proof": {
    "type": "EthereumBlockchainProof",
    "blockchainAnchor": {
      "network": "Sepolia",
      "contractAddress": "0xe2874C21750DF4E226DaaAFbDA86E95eA7Db4e9F",
      "transactionHash": "0xabc123...",
      "certificateHash": "0xdef456..."
    }
  }
};

export default {
  generateVerifiableCredential,
  validateVC,
  extractCertHashFromVC,
  extractStudentAddressFromVC,
  formatVC,
  EXAMPLE_VC
};
