import React, { useState, useRef, useEffect } from 'react';
import Header from './common/Header';
import ImageUpload from './upload/ImageUpload';
import ProcessingStatus from './upload/ProcessingStatus';
import ExtractionResults from './results/ExtractionResults';
import ExtractionsList from './extractions/ExtractionsList';
import ViewModal from './extractions/ViewModal';
import EditModal from './extractions/EditModal';
import {
  uploadImage,
  startExtraction,
  getExtractionResult,
  fetchAllExtractions as fetchExtractionsAPI,
  deleteExtraction as deleteExtractionAPI,
  deleteAllExtractions as deleteAllExtractionsAPI,
  updateExtraction as updateExtractionAPI
} from './utils/api';
import { isEmptyResult } from './utils/helpers';

const Home = () => {
  // Upload state
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [messages, setMessages] = useState([]);
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractionData, setExtractionData] = useState(null);
  const [viewMode, setViewMode] = useState('json');
  const [runId, setRunId] = useState(null);
  const fileInputRef = useRef(null);
  const messagesContainerRef = useRef(null);

  // Extraction management state
  const [extractions, setExtractions] = useState([]);
  const [loadingExtractions, setLoadingExtractions] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentEdit, setCurrentEdit] = useState(null);
  const [tempEditData, setTempEditData] = useState({});
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [currentViewData, setCurrentViewData] = useState(null);

  const addMessage = async (text, delayMs = 400) => {
    if (delayMs > 0) await new Promise(res => setTimeout(res, delayMs));
    setMessages(prev => [...prev, {
      id: Date.now() + Math.random(),
      text,
      timestamp: new Date().toLocaleTimeString()
    }]);
    setTimeout(() => {
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    }, 100);
  };

  const handleExtract = async () => {
    if (!image) return;

    setIsProcessing(true);
    setProgress(0);
    setMessages([]);
    setExtractionData(null);

    try {
      await addMessage('Image upload started...');
      setProgress(10);

      const newRunId = await uploadImage(image);
      setRunId(newRunId);

      await addMessage('Image upload completed.');
      setProgress(20);
      await addMessage(`Run ID: ${newRunId}`);
      setProgress(30);
      await addMessage('Extraction started...');
      setProgress(40);

      await startExtraction(newRunId);
      await addMessage('Processing...');
      setProgress(60);

      let result = null;
      let tries = 0;
      while (true) {
        await new Promise(resolve => setTimeout(resolve, 1400));
        try {
          result = await getExtractionResult(newRunId, 'json');
          break;
        } catch (error) {
          tries += 1;
          if (tries > 100) throw new Error('Timeout waiting for result.');
        }
      }

      await addMessage('Generating response...');
      setProgress(80);
      await new Promise(res => setTimeout(res, 1200));

      if (isEmptyResult(result)) {
        await addMessage('Extraction failed: No valid data found.');
        setExtractionData(null);
      } else {
        setExtractionData(result);
        await addMessage('Extraction completed!');
      }

      setProgress(100);
      fetchExtractions();
    } catch (error) {
      await addMessage(`Error: ${error.message}`);
      setExtractionData(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleCancel = () => {
    setImage(null);
    setPreviewUrl('');
    setMessages([]);
    setProgress(0);
    setExtractionData(null);
    setRunId(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const downloadData = async (format) => {
    if (!runId) return;
    try {
      const data = await getExtractionResult(runId, format);
      const blob = new Blob([format === 'csv' ? data : JSON.stringify(data, null, 2)], {
        type: format === 'csv' ? 'text/csv' : 'application/json'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `extraction.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      await addMessage(`Download error: ${error.message}`);
    }
  };

  const fetchExtractions = async () => {
    setLoadingExtractions(true);
    try {
      const data = await fetchExtractionsAPI();
      setExtractions(data);
    } catch (err) {
      addMessage(`Failed to load extractions: ${err.message}`);
    } finally {
      setLoadingExtractions(false);
    }
  };

  const deleteExtraction = async (id) => {
    try {
      await deleteExtractionAPI(id);
      fetchExtractions();
      addMessage('Extraction deleted.');
    } catch (err) {
      addMessage(`Delete failed: ${err.message}`);
    }
  };

  const deleteAllExtractions = async () => {
    if (!window.confirm('Delete all extractions? This cannot be undone.')) return;
    try {
      await deleteAllExtractionsAPI();
      fetchExtractions();
      addMessage('All extractions deleted.');
    } catch (err) {
      addMessage(`Delete all failed: ${err.message}`);
    }
  };

  const updateExtraction = async () => {
    try {
      JSON.parse(tempEditData.resultJson);
      await updateExtractionAPI(currentEdit.id, tempEditData);
      setEditModalOpen(false);
      fetchExtractions();
      addMessage('Extraction updated.');

      if (currentEdit.runId === runId) {
        try {
          const updatedResult = JSON.parse(tempEditData.resultJson);
          setExtractionData(updatedResult);
        } catch (e) {
          addMessage('Could not parse updated JSON for display.');
        }
      }
    } catch (err) {
      if (err instanceof SyntaxError) {
        addMessage('Invalid JSON in result field.');
      } else {
        addMessage(`Update failed: ${err.message}`);
      }
    }
  };

  const openEditModal = (extraction) => {
    setCurrentEdit(extraction);
    try {
      const parsed = JSON.parse(extraction.resultJson);
      setTempEditData({
        documentType: extraction.documentType,
        resultJson: JSON.stringify(parsed, null, 2),
        avgConfidence: extraction.avgConfidence,
        runId: extraction.runId
      });
    } catch (e) {
      setTempEditData({
        documentType: extraction.documentType,
        resultJson: extraction.resultJson,
        avgConfidence: extraction.avgConfidence,
        runId: extraction.runId
      });
    }
    setEditModalOpen(true);
  };

  const openViewModal = (extraction) => {
    try {
      const parsed = JSON.parse(extraction.resultJson);
      setCurrentViewData(parsed);
    } catch (e) {
      setCurrentViewData(null);
    }
    setViewModalOpen(true);
  };

  useEffect(() => {
    fetchExtractions();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ImageUpload
            image={image}
            previewUrl={previewUrl}
            onImageUpload={handleImageUpload}
            onExtract={handleExtract}
            onCancel={handleCancel}
            isProcessing={isProcessing}
            fileInputRef={fileInputRef}
          />

          <ProcessingStatus
            messages={messages}
            progress={progress}
            isProcessing={isProcessing}
            messagesContainerRef={messagesContainerRef}
          />
        </div>

        {extractionData && !isEmptyResult(extractionData) && (
          <ExtractionResults
            extractionData={extractionData}
            viewMode={viewMode}
            setViewMode={setViewMode}
            onDownload={downloadData}
          />
        )}

        <ExtractionsList
          extractions={extractions}
          loadingExtractions={loadingExtractions}
          onRefresh={fetchExtractions}
          onDeleteAll={deleteAllExtractions}
          onView={openViewModal}
          onEdit={openEditModal}
          onDelete={deleteExtraction}
        />

        <ViewModal
          isOpen={viewModalOpen}
          data={currentViewData}
          onClose={() => setViewModalOpen(false)}
        />

        <EditModal
          isOpen={editModalOpen}
          extraction={currentEdit}
          editData={tempEditData}
          setEditData={setTempEditData}
          onSave={updateExtraction}
          onClose={() => setEditModalOpen(false)}
        />
      </div>
    </div>
  );
};

export default Home;