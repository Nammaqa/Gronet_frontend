import { useState, useEffect } from 'react';
import { saveContent, unsaveContent, getSavedContent } from '../services/api';

/**
 * Custom hook for managing saved content globally
 * Works with posts, discussions, and articles
 * 
 * @param {string} contentSlug - The slug of the content
 * @param {string} contentId - The ID of the content
 * @returns {Object} - {isSaved, toggleSave, loading, showNotification, notificationMessage}
 */
export const useSaveContent = (contentSlug, contentId) => {
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  // Check if content is already saved on mount and when dependencies change
  useEffect(() => {
    if (contentSlug || contentId) {
      checkIfSaved();
    }
    
    // Listen for storage changes
    window.addEventListener('storage', checkIfSaved);
    return () => window.removeEventListener('storage', checkIfSaved);
  }, [contentSlug, contentId]);

  const checkIfSaved = async () => {
    try {
      const localSaved = JSON.parse(localStorage.getItem('savedContent') || '[]');
      // Check by both contentSlug and id for compatibility
      const found = localSaved.some(item => 
        item.contentSlug === contentSlug || item.id === contentId
      );
      setIsSaved(found);
    } catch (error) {
      console.warn('Error checking saved status:', error);
      setIsSaved(false);
    }
  };

  const toggleSave = async (contentData = {}) => {
    try {
      setLoading(true);
      const newSavedState = !isSaved;
      const localSaved = JSON.parse(localStorage.getItem('savedContent') || '[]');

      if (newSavedState) {
        // Check if already saved
        const exists = localSaved.some(item => item.contentSlug === contentSlug || item.id === contentId);
        
        if (!exists) {
          const savedItem = {
            contentSlug,
            id: contentId,
            contentType: "post",
            savedAt: new Date().toISOString(),
            ...contentData,
          };
          localSaved.push(savedItem);
          setNotificationMessage('✓ Added to Saved');
        } else {
          setNotificationMessage('Already saved');
        }
      } else {
        // Remove from saved - check both id and contentSlug
        const filtered = localSaved.filter(item => 
          item.contentSlug !== contentSlug && item.id !== contentId
        );
        localSaved.length = 0;
        localSaved.push(...filtered);
        setNotificationMessage('✓ Removed from Saved');
      }

      localStorage.setItem('savedContent', JSON.stringify(localSaved));
      setIsSaved(newSavedState);
      
      // Show notification
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 2000);

      // Trigger storage event for profile page update
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'savedContent',
      }));

    } catch (error) {
      console.error('Error toggling save:', error);
      setNotificationMessage('✗ Error saving');
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 2000);
    } finally {
      setLoading(false);
    }
  };

  return {
    isSaved,
    toggleSave,
    loading,
    showNotification,
    notificationMessage,
  };
};

export default useSaveContent;
