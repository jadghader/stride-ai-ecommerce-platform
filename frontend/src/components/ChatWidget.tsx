import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../store";
import { addMessage } from "../store/chatSlice";
import styled, { keyframes } from "styled-components";
import SendIcon from "@mui/icons-material/Send";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import CloseIcon from "@mui/icons-material/Close";
import ReactMarkdown from "react-markdown"; // Import react-markdown
import { API_URL, X_API_KEY } from "../config/apiConfig";
interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0% { opacity: 0.4; }
  50% { opacity: 0.8; }
  100% { opacity: 0.4; }
`;

// Styled Components
const Wrapper = styled.div`
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 999;
`;

const ToggleButton = styled.button`
  background-color: ${({ theme }) => theme.buttonPrimary || "#3b82f6"};
  color: white;
  padding: 16px;
  border: none;
  border-radius: 9999px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary || "#2563eb"};
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
  }
`;

const ChatBox = styled.div`
  width: 380px;
  height: 520px;
  background-color: white;
  border-radius: 24px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
  animation: ${fadeIn} 0.3s ease-out;
`;

const Header = styled.div`
  background-color: ${({ theme }) => theme.primary || "#3b82f6"};
  color: white;
  padding: 20px;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const HeaderContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Title = styled.div`
  font-size: 1.1rem;
  font-weight: 700;
`;

const SubTitle = styled.div`
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.8);
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: background-color 0.2s;

  &:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }
`;

const ChatMessages = styled.div`
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  background-color: #f9fafb;
  display: flex;
  flex-direction: column;
  gap: 12px;
  scroll-behavior: smooth;
`;

const MessageContainer = styled.div<{ isUser: boolean }>`
  display: flex;
  flex-direction: ${(props) => (props.isUser ? "row-reverse" : "row")};
  align-items: flex-end;
  gap: 8px;
  margin-bottom: 4px;
  animation: ${fadeIn} 0.3s ease-out;
`;

const Avatar = styled.div<{ isUser: boolean }>`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: ${(props) => (props.isUser ? "#3b82f6" : "#6b7280")};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
`;

const MessageBubble = styled.div<{ isUser: boolean }>`
  background-color: ${(props) =>
    props.isUser
      ? props.theme.primary || "#3b82f6"
      : props.theme.secondary ||
        "#9ca3af"}; /* User: primary, Assistant: secondary */
  color: ${(props) =>
    props.isUser
      ? "white"
      : "black"}; /* User text is white, Assistant text is black */
  padding: 12px 16px;
  border-radius: 18px;
  border-bottom-right-radius: ${(props) => (props.isUser ? "4px" : "18px")};
  border-bottom-left-radius: ${(props) => (props.isUser ? "18px" : "4px")};
  max-width: 70%;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  font-size: 0.95rem;
  line-height: 1.4;
  word-wrap: break-word; /* Ensure long words break properly */
  overflow-wrap: break-word; /* Same effect, for better compatibility */
  word-break: break-word; /* Ensures text wraps properly even in narrow spaces */
  white-space: normal; /* Allow text to wrap normally */
  ul,
  ol {
    list-style-type: none;
    padding-left: 0;
    margin-left: 0;
  }

  /* Optional: Add some styling to the list items to make them look better */
  li {
    padding-left: 1rem;
    margin-bottom: 0.5rem;
  }
`;

const TypingIndicator = styled.div`
  display: flex;
  gap: 4px;
  padding: 6px 12px;
  background-color: white;
  border-radius: 18px;
  border-bottom-left-radius: 4px;
  max-width: 60px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
`;

const TypingDot = styled.div`
  width: 8px;
  height: 8px;
  background-color: #9ca3af;
  border-radius: 50%;
  animation: ${pulse} 1.4s infinite ease-in-out;

  &:nth-child(1) {
    animation-delay: 0s;
  }
  &:nth-child(2) {
    animation-delay: 0.2s;
  }
  &:nth-child(3) {
    animation-delay: 0.4s;
  }
`;

const InputWrapper = styled.div`
  padding: 16px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  gap: 12px;
  background-color: white;
`;

const InputField = styled.input`
  flex: 1;
  padding: 14px 18px;
  font-size: 0.95rem;
  border: 1px solid #e5e7eb;
  border-radius: 9999px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;

  &:focus {
    border-color: ${({ theme }) => theme.primary || "#3b82f6"};
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const SendButton = styled.button`
  background-color: ${({ theme }) => theme.buttonPrimary || "#3b82f6"};
  color: white;
  width: 46px;
  height: 46px;
  border: none;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary || "#2563eb"};
    transform: translateY(-2px);
  }

  &:disabled {
    background-color: #9ca3af;
    cursor: not-allowed;
    transform: none;
  }
`;

const ChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();
  const messages = useSelector((state: RootState) => state.chat.history);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (open) {
      scrollToBottom();
    }
  }, [messages, open, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      role: "user",
      content: input.trim(),
    };
    dispatch(addMessage(userMsg));
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch(`${API_URL}/chatbot/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": X_API_KEY },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      });

      if (!res.ok) throw new Error("Failed to get response");

      const data = await res.json();
      const reply = data?.content || "Sorry, I couldn't process your request.";
      dispatch(addMessage({ role: "assistant", content: reply }));
    } catch (err) {
      dispatch(
        addMessage({
          role: "assistant",
          content:
            "I'm having trouble connecting right now. Please try again later.",
        })
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (role: string) => {
    return role === "user" ? "You" : "AI";
  };

  return (
    <Wrapper>
      {!open ? (
        <ToggleButton onClick={() => setOpen(true)}>
          <ChatBubbleOutlineIcon />
        </ToggleButton>
      ) : (
        <ChatBox>
          <Header>
            <HeaderContent>
              <Title>Stride</Title>
              <SubTitle>Smart Agent Assistant</SubTitle>
            </HeaderContent>
            <CloseButton onClick={() => setOpen(false)}>
              <CloseIcon fontSize="small" />
            </CloseButton>
          </Header>

          <ChatMessages>
            {messages.length === 0 && (
              <MessageContainer isUser={false}>
                <Avatar isUser={false}>AI</Avatar>
                <MessageBubble isUser={false}>
                  Hi there! How can I help you today?
                </MessageBubble>
              </MessageContainer>
            )}

            {messages.map((msg, idx) => (
              <MessageContainer key={idx} isUser={msg.role === "user"}>
                <Avatar isUser={msg.role === "user"}>
                  {getInitials(msg.role)}
                </Avatar>
                <MessageBubble isUser={msg.role === "user"}>
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </MessageBubble>
              </MessageContainer>
            ))}

            {isLoading && (
              <MessageContainer isUser={false}>
                <Avatar isUser={false}>AI</Avatar>
                <TypingIndicator>
                  <TypingDot />
                  <TypingDot />
                  <TypingDot />
                </TypingIndicator>
              </MessageContainer>
            )}

            <div ref={messagesEndRef} />
          </ChatMessages>

          <InputWrapper>
            <InputField
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={isLoading}
            />
            <SendButton
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
            >
              <SendIcon fontSize="small" />
            </SendButton>
          </InputWrapper>
        </ChatBox>
      )}
    </Wrapper>
  );
};

export default ChatWidget;
