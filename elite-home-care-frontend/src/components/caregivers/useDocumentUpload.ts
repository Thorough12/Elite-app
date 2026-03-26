/* eslint-disable @typescript-eslint/no-explicit-any */
import { useRef, useState } from 'react';
import { ENDPOINTS, getApiUrl } from '../../config/api';
import { post } from '../../utils/apiUtils';

export interface FileInfo {
  url: string;
  name: string;
  size: number;
}

export function useDocumentUpload(
  url: string, // Optional URL for the API endpoint,
  userId?: string,
  docType?: 'Personal' | 'Health' | 'Records' | 'Assessments'
) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setFileInfo(null);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file.');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      const uploadRes = await post(getApiUrl(ENDPOINTS.FILE.UPLOAD), formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = uploadRes.data?.image_url || uploadRes.data?.data?.image_url;
      if (!url) throw new Error('No URL returned from upload');
      const nameWithExt = selectedFile.name;
      const name = nameWithExt.replace(/\.[^/.]+$/, '');
      const size = +(selectedFile.size / (1024 * 1024)).toFixed(2); // MB
      setFileInfo({ url, name, size });
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  /**
   * Save the document and optionally run mutate (to refresh data) and onSuccess (to close modal, etc).
   * @param onSuccess callback after save (e.g. close modal)
   * @param mutate optional function to refresh data
   */
  const handleSaveDocument = async (
    onSuccess?: () => void,
    mutate?: () => void
  ) => {
    if (!fileInfo || !userId || !docType) return;
    setUploading(true);
    setError(null);
    try {
      await post(getApiUrl(url), {
        document_name: fileInfo.name,
        document_url: fileInfo.url,
        document_size: fileInfo.size.toString(),
      });
      setSelectedFile(null);
      setFileInfo(null);
      if (mutate) mutate();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Save failed');
    } finally {
      setUploading(false);
    }
  };

  return {
    fileInputRef,
    selectedFile,
    uploading,
    error,
    fileInfo,
    setSelectedFile,
    setFileInfo,
    setError,
    handleFileChange,
    handleUpload,
    handleSaveDocument,
  };
}
