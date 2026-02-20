import pdfParse from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Document } from "@langchain/core/documents";

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  return data.text;
}

export async function pdfToDocuments(
  buffer: Buffer,
  metadata: Record<string, string> = {}
): Promise<Document[]> {
  const text = await extractTextFromPDF(buffer);

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 50,
  });

  const docs = await splitter.createDocuments(
    [text],
    [{ source: metadata.source || "uploaded-menu.pdf", ...metadata }]
  );

  return docs;
}
