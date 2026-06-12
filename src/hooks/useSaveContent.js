import { useState, useEffect } from 'react';

/**
 * Custom hook for managing saved content globally
 * Works with posts, discussions, and articles
 * 
 * @param {string|Object} slugOrOptions - The slug of the content OR an options object
 * @param {string} contentId - The ID of the content (if first arg is slug)
 * @returns {Object} - {isSaved, saved, toggleSave, toggle, loading, showNotification, notificationMessage}
 */
export const useSaveContent = (slugOrOptions, contentId) => {
  // Handle both (slug, id) and ({contentSlug, contentId}) patterns
  const options = typeof slugOrOptions === 'object' ? slugOrOptions : { contentSlug: slugOrOptions, contentId };
  const finalSlug = options.contentSlug || options.slug;
  const finalId = options.contentId || options.id;

  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  // Check if content is already saved on mount and when dependencies change
  useEffect(() => {
    if (finalSlug || finalId) {
      checkIfSaved();
    }

    // Listen for storage changes
    window.addEventListener('storage', checkIfSaved);
    return () => window.removeEventListener('storage', checkIfSaved);
  }, [finalSlug, finalId]);

  const checkIfSaved = async () => {
    try {
      const localSaved = JSON.parse(localStorage.getItem('savedContent') || '[]');
      // Check by both contentSlug and id for compatibility
      const found = localSaved.some(item =>
        (finalSlug && item.contentSlug === finalSlug) || 
        (finalId && item.id === finalId)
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
        const exists = localSaved.some(item => 
          (finalSlug && item.contentSlug === finalSlug) || 
          (finalId && item.id === finalId)
        );

        if (!exists) {
          const savedItem = {
            contentSlug: finalSlug,
            id: finalId,
            contentType: options.contentType || "post",
            savedAt: new Date().toISOString(),
            ...contentData,
          };
          localSaved.push(savedItem);
          setNotificationMessage('✓ Added to Saved');
        } else {
          setNotificationMessage('Already saved');
        }
      } else {
        // Remove from saved
        const filtered = localSaved.filter(item =>
          (!finalSlug || item.contentSlug !== finalSlug) && 
          (!finalId || item.id !== finalId)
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
    saved: isSaved, // Alias for backward compatibility
    toggleSave,
    toggle: toggleSave, // Alias for backward compatibility
    loading,
    showNotification,
    notificationMessage,
  };
};

// Also export as useSave for compatibility with GroupDetails.jsx
export const useSave = useSaveContent;

export default useSaveContent;
