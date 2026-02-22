// src/pages/VerifyEmail.tsx
import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import styled from "styled-components";
import CircularProgress from "@mui/material/CircularProgress";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { verifyEmailApi } from "../config/authApi";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

// Styled Components
const Container = styled.div`
  max-width: 400px;
  margin: 100px auto;
  padding: 30px;
  background-color: ${({ theme }) => theme.background};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  text-align: center;
`;

const Title = styled.h2`
  margin-bottom: 20px;
  color: ${({ theme }) => theme.text};
`;

const Message = styled.p`
  color: ${({ theme }) => theme.text};
  margin-top: 20px;
`;

const VerifyEmail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigateWithScroll();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );

  const [hasVerified, setHasVerified] = useState(false);

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token || hasVerified) return; // prevent duplicate call
      setHasVerified(true); // mark as done

      setLoading(true);
      try {
        await verifyEmailApi(token);
        setLoading(false);
        setSnackbarMessage("Email verified successfully! Redirecting...");
        setSnackbarSeverity("success");
        setSnackbarOpen(true);
        setTimeout(() => navigate("/"), 3000);
      } catch (err: any) {
        setError("Email verification failed. Please try again.");
        setSnackbarMessage(err.message || "Verification failed");
        setSnackbarSeverity("error");
        setSnackbarOpen(true);
        setLoading(false);
      }
    };

    verifyEmail();
  }, [token, hasVerified, navigate]);

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  return (
    <Container>
      <Title>Verifying Your Email...</Title>
      {loading ? (
        <CircularProgress size={40} />
      ) : error ? (
        <Message>{error}</Message>
      ) : (
        <Message>Email verified successfully! Redirecting...</Message>
      )}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default VerifyEmail;
