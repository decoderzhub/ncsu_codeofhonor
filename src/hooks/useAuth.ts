import { useAuthStore } from '../stores/authStore';

export const useAuth = () => {
  const {
    user,
    session,
    isAuthenticated,
    loading,
    showChatbot,
    chatTriggerMessage,
    onUpdateServiceRelevanceCallback,
    currentFormStep,
    initialized,
    setChatTriggerMessage,
    setOnUpdateServiceRelevanceCallback,
    setCurrentFormStep,
  } = useAuthStore();

  return {
    user,
    session,
    isAuthenticated,
    loading,
    showChatbot,
    chatTriggerMessage,
    onUpdateServiceRelevanceCallback,
    currentFormStep,
    initialized,
    setChatTriggerMessage,
    setOnUpdateServiceRelevanceCallback,
    setCurrentFormStep,
  };
};