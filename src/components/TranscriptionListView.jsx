import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranscriptionStore } from '../hooks/useTranscriptionStore';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from './ui/dialog'; // Import Dialog components
import { Textarea } from './ui/textarea'; // Import Textarea
import { Label } from './ui/label'; // Import Label
import { TrashIcon, PencilSquareIcon } from '@heroicons/react/24/outline'; // Icons

const TranscriptionListView = () => {
  const { getTranscriptions, deleteTranscription, updateTranscription } = useTranscriptionStore(); // Add updateTranscription
  const [transcriptions, setTranscriptions] = useState([]);
  const [editingTranscription, setEditingTranscription] = useState(null); // State for the transcription being edited
  const [editedText, setEditedText] = useState(''); // State for the text in the modal's textarea

  useEffect(() => {
    // Fetch transcriptions on mount and sort them (newest first)
    setTranscriptions(getTranscriptions());
  }, [getTranscriptions]); // Re-fetch if the hook function identity changes (unlikely but safe)

  const handleDelete = (id, event) => {
    event.preventDefault(); // Prevent navigation if clicking button inside Link
    event.stopPropagation(); // Prevent event bubbling
    if (window.confirm('Are you sure you want to delete this transcription?')) {
      deleteTranscription(id);
      // Re-fetch the list after deletion to update the UI
      setTranscriptions(getTranscriptions());
    }
  };

  const formatTimestamp = (isoString) => {
    if (!isoString) return 'N/A';
    try {
      return new Date(isoString).toLocaleString();
    } catch (e) {
      return 'Invalid Date';
    }
  };

  const createPreview = (text, length = 100) => {
    if (!text) return '';
    return text.length > length ? text.substring(0, length) + '...' : text;
  };

  // --- Edit Modal Handlers ---
  const handleEditClick = (transcription, event) => {
    event.preventDefault(); // Prevent link navigation
    event.stopPropagation(); // Prevent event bubbling
    setEditingTranscription(transcription);
    setEditedText(transcription.text || ''); // Initialize textarea with current text
  };

  const handleSaveEdit = () => {
    if (editingTranscription) {
      updateTranscription(editingTranscription.id, { ...editingTranscription, text: editedText });
      setTranscriptions(getTranscriptions()); // Refresh list
      setEditingTranscription(null); // Close modal
      setEditedText(''); // Reset text
    }
  };

  const handleModalClose = () => {
    setEditingTranscription(null);
    setEditedText('');
  };

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-semibold mb-4">Saved Transcriptions</h1>
      {transcriptions.length === 0 ? (
        <p className="text-gray-500">No transcriptions saved yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {transcriptions.map((transcription) => (
            <div key={transcription.id} className="relative"> {/* Use div instead of Link for the outer container */}
              <Card className="h-full flex flex-col hover:shadow-lg transition-shadow duration-200">
                {/* Make Card content clickable to navigate, but allow buttons to work */}
                <Link to={`/transcriptions/${transcription.id}`} className="absolute inset-0 z-0 rounded-lg" aria-label="View transcription detail"></Link>
                {/* Card content remains the same */}
                <CardHeader>
                  <CardTitle className="text-lg">
                    Session from {formatTimestamp(transcription.timestamp)}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-sm text-gray-600 break-words">
                    {createPreview(transcription.text)}
                  </p>
                </CardContent>
                <CardFooter className="flex justify-end gap-2 z-10 relative"> {/* Add gap, z-index and relative positioning */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => handleEditClick(transcription, e)}
                    title="Edit Transcription"
                  >
                    <PencilSquareIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={(e) => handleDelete(transcription.id, e)}
                    title="Delete Transcription"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <Dialog open={!!editingTranscription} onOpenChange={(isOpen) => !isOpen && handleModalClose()}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Transcription</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <p className="text-sm text-muted-foreground italic">
              The patient has the right to adjust the content of the transcription.
            </p>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="transcription-text" className="text-right">
                Text
              </Label>
              <Textarea
                id="transcription-text"
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                className="col-span-3 h-64" // Make textarea larger
                placeholder="Transcription text..."
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="button" onClick={handleSaveEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TranscriptionListView;