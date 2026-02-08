import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import DOMPurify from 'dompurify';
import { socketService } from '../../../api/socketService';
import { Send, Sparkles } from 'lucide-react';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
};

const Dhara: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hi, I am Dhara. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const listEndRef = useRef<HTMLDivElement | null>(null);
  const conversationIdRef = useRef<string>(`conv-${Date.now()}`);

  const renderHtmlContent = (content: string) => {
    const hasHtmlTags = /<[^>]*>/g.test(content);
    if (hasHtmlTags) {
      const sanitizedHtml = DOMPurify.sanitize(content, {
        ALLOWED_TAGS: ['div', 'p', 'ul', 'li', 'strong', 'em', 'br', 'span'],
        ALLOWED_ATTR: []
      });
      return <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />;
    }
    return content;
  };

  const canSend = useMemo(() => input.trim().length > 0 && !loading, [input, loading]);

  useEffect(() => {
    const handleStream = (data: { chunk: string; index: number; conversationId: string }) => {
      setStreamingContent(prev => prev + data.chunk);
    };

    const handleComplete = (data: { fullResponse: string; conversationId: string }) => {
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMsg = newMessages[newMessages.length - 1];
        if (lastMsg?.isStreaming) {
          newMessages[newMessages.length - 1] = {
            role: 'assistant',
            content: data.fullResponse
          };
        } else {
          newMessages.push({
            role: 'assistant',
            content: data.fullResponse
          });
        }
        return newMessages;
      });
      setStreamingContent('');
      setLoading(false);
    };

    const handleError = (data: { message: string; conversationId: string }) => {
      setMessages(prev => [
        ...prev.filter(m => !m.isStreaming),
        { role: 'assistant', content: `Error: ${data.message}. Please try again.` }
      ]);
      setStreamingContent('');
      setLoading(false);
    };

    socketService.on('chat:stream', handleStream);
    socketService.on('chat:complete', handleComplete);
    socketService.on('chat:error', handleError);

    return () => {
      socketService.off('chat:stream', handleStream);
      socketService.off('chat:complete', handleComplete);
      socketService.off('chat:error', handleError);
    };
  }, []);

  useEffect(() => {
    if (streamingContent && loading) {
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMsg = newMessages[newMessages.length - 1];
        if (lastMsg?.isStreaming) {
          newMessages[newMessages.length - 1] = {
            role: 'assistant',
            content: streamingContent,
            isStreaming: true
          };
        } else {
          newMessages.push({
            role: 'assistant',
            content: streamingContent,
            isStreaming: true
          });
        }
        return newMessages;
      });
    }
  }, [streamingContent, loading]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, streamingContent]);

  const sendMessage = useCallback(() => {
    if (!canSend) return;
    const userText = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userText }]);
    setLoading(true);
    setStreamingContent('');

    if (!socketService.isConnected()) {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'Connection lost. Please refresh the page and login again.' }
      ]);
      setLoading(false);
      return;
    }

    socketService.emit('chat:send', {
      message: userText,
      conversationId: conversationIdRef.current
    });
  }, [canSend, input]);

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-green-50/50 to-white p-3">
      {/* Compact Header */}
      <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl shadow-sm border border-gray-100 mb-3">
        <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-md">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-green-700">Dhara</h1>
          <p className="text-xs text-gray-500">Farm Assistant</p>
        </div>
      </div>

      {/* Chat Container - More Compact */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden min-h-0">
        {/* Messages - Less Padding */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] px-3 py-2 rounded-lg text-sm ${m.role === 'user'
                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-800'
                  }`}
              >
                {renderHtmlContent(m.content)}
                {m.isStreaming && <span className="inline-block ml-1 w-0.5 h-4 bg-current animate-pulse"></span>}
              </div>
            </div>
          ))}
          {loading && !streamingContent && (
            <div className="flex justify-start">
              <div className="bg-gray-100 px-3 py-2 rounded-lg">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={listEndRef} />
        </div>

        {/* Input - Compact */}
        <div className="border-t border-gray-200 p-2 bg-gray-50/50">
          <div className="flex gap-2">
            <input
              className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm placeholder:text-gray-400"
              placeholder="Ask anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={!canSend}
              className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium text-sm flex items-center gap-1.5 shadow-md hover:shadow-lg"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </button>
          </div>
          <p className="text-[10px] text-gray-400 mt-1.5 text-center">
            Powered by Ila Assistant
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dhara;
