import { useState, type ChangeEvent } from "react";
import { Upload, CheckCircle, AlertCircle } from "lucide-react";
import { uploadMenuPDF } from "../../api/menu.api";

export function MenuUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setResult(null);

    try {
      const response = await uploadMenuPDF(file);
      setResult({
        success: true,
        message: `${response.filename} uploaded successfully (${response.chunks} sections indexed)`,
      });
    } catch (error) {
      setResult({
        success: false,
        message: (error as Error).message,
      });
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="menu-upload">
      <label className="upload-label">
        <Upload size={20} />
        <span>{isUploading ? "Uploading..." : "Upload Menu PDF"}</span>
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          disabled={isUploading}
          hidden
        />
      </label>
      {result && (
        <div className={`upload-result ${result.success ? "success" : "error"}`}>
          {result.success ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{result.message}</span>
        </div>
      )}
    </div>
  );
}
