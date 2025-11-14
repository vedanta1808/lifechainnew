/**
 * AI Document Detection Utility
 * Detects document types (Degree, Marks, ID) from file content
 * Uses text extraction and pattern matching for classification
 */

export type DocumentType = "Degree" | "Marks" | "ID" | "Other";

export interface DocumentDetectionResult {
  type: DocumentType;
  confidence: number;
  extractedText?: string;
  metadata?: {
    keywords?: string[];
    detectedFields?: string[];
  };
}

/**
 * Extract text from PDF file
 * Note: This is a simplified version. In production, use a proper PDF parser like pdf.js
 */
const extractTextFromPDF = async (file: File): Promise<string> => {
  // For now, return a placeholder. In production, use pdf.js or similar
  // This would require additional dependencies
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      // Simplified: In production, parse PDF properly
      resolve("PDF content extraction - requires pdf.js implementation");
    };
    reader.readAsArrayBuffer(file);
  });
};

/**
 * Extract text from image using OCR
 * Note: This is a placeholder. In production, use Tesseract.js or cloud OCR service
 */
const extractTextFromImage = async (file: File): Promise<string> => {
  // Placeholder for OCR implementation
  // In production, use Tesseract.js: npm install tesseract.js
  return new Promise((resolve) => {
    resolve("Image OCR - requires Tesseract.js implementation");
  });
};

/**
 * Detect document type based on keywords and patterns
 */
const classifyDocumentType = (text: string, fileName: string): DocumentType => {
  const lowerText = text.toLowerCase();
  const lowerFileName = fileName.toLowerCase();

  // Degree certificate keywords
  const degreeKeywords = [
    "degree",
    "bachelor",
    "master",
    "doctorate",
    "phd",
    "graduation",
    "certificate",
    "diploma",
    "university",
    "college",
    "education",
    "awarded",
    "conferred",
  ];

  // Marks/Transcript keywords
  const marksKeywords = [
    "marks",
    "grade",
    "gpa",
    "cgpa",
    "transcript",
    "result",
    "score",
    "percentage",
    "semester",
    "subject",
    "credit",
    "course",
  ];

  // ID document keywords
  const idKeywords = [
    "identity",
    "passport",
    "driving license",
    "driving licence",
    "aadhaar",
    "pan card",
    "ssn",
    "social security",
    "national id",
    "citizenship",
    "date of birth",
    "dob",
    "address",
  ];

  // Count keyword matches
  const degreeMatches = degreeKeywords.filter((keyword) =>
    lowerText.includes(keyword) || lowerFileName.includes(keyword)
  ).length;

  const marksMatches = marksKeywords.filter((keyword) =>
    lowerText.includes(keyword) || lowerFileName.includes(keyword)
  ).length;

  const idMatches = idKeywords.filter((keyword) =>
    lowerText.includes(keyword) || lowerFileName.includes(keyword)
  ).length;

  // Determine type based on highest match count
  const maxMatches = Math.max(degreeMatches, marksMatches, idMatches);

  if (maxMatches === 0) {
    return "Other";
  }

  if (degreeMatches === maxMatches) {
    return "Degree";
  }

  if (marksMatches === maxMatches) {
    return "Marks";
  }

  if (idMatches === maxMatches) {
    return "ID";
  }

  return "Other";
};

/**
 * Calculate confidence score based on keyword matches
 */
const calculateConfidence = (
  text: string,
  fileName: string,
  detectedType: DocumentType
): number => {
  const lowerText = text.toLowerCase();
  const lowerFileName = fileName.toLowerCase();

  let keywordCount = 0;
  let totalKeywords = 0;

  if (detectedType === "Degree") {
    const keywords = [
      "degree",
      "bachelor",
      "master",
      "certificate",
      "university",
      "graduation",
    ];
    totalKeywords = keywords.length;
    keywordCount = keywords.filter(
      (k) => lowerText.includes(k) || lowerFileName.includes(k)
    ).length;
  } else if (detectedType === "Marks") {
    const keywords = ["marks", "grade", "gpa", "transcript", "result", "score"];
    totalKeywords = keywords.length;
    keywordCount = keywords.filter(
      (k) => lowerText.includes(k) || lowerFileName.includes(k)
    ).length;
  } else if (detectedType === "ID") {
    const keywords = [
      "identity",
      "passport",
      "license",
      "aadhaar",
      "date of birth",
      "address",
    ];
    totalKeywords = keywords.length;
    keywordCount = keywords.filter(
      (k) => lowerText.includes(k) || lowerFileName.includes(k)
    ).length;
  }

  // Calculate confidence as percentage
  const confidence = Math.min(100, (keywordCount / totalKeywords) * 100);
  return Math.max(30, confidence); // Minimum 30% confidence
};

/**
 * Main function to detect document type
 * @param file - File to analyze
 * @returns Detection result with type and confidence
 */
export const detectDocumentType = async (
  file: File
): Promise<DocumentDetectionResult> => {
  try {
    let extractedText = "";

    // Extract text based on file type
    if (file.type === "application/pdf") {
      extractedText = await extractTextFromPDF(file);
    } else if (file.type.startsWith("image/")) {
      extractedText = await extractTextFromImage(file);
    } else if (
      file.type === "application/msword" ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      // For DOC files, we'd need a DOC parser
      extractedText = "DOC file - text extraction requires additional library";
    }

    // Use filename as fallback for detection
    const detectionText = extractedText || file.name;

    // Detect type
    const detectedType = classifyDocumentType(detectionText, file.name);

    // Calculate confidence
    const confidence = calculateConfidence(
      detectionText,
      file.name,
      detectedType
    );

    // Extract relevant keywords
    const keywords = detectionText
      .toLowerCase()
      .split(/\s+/)
      .filter((word) => word.length > 4)
      .slice(0, 10);

    return {
      type: detectedType,
      confidence: Math.round(confidence),
      extractedText: extractedText || undefined,
      metadata: {
        keywords,
        detectedFields: [],
      },
    };
  } catch (error) {
    console.error("Error detecting document type:", error);
    // Fallback: use filename for basic detection
    const detectedType = classifyDocumentType("", file.name);
    return {
      type: detectedType,
      confidence: 50,
      metadata: {
        keywords: [],
        detectedFields: [],
      },
    };
  }
};

