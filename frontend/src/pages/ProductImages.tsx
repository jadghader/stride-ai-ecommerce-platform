import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styled, { keyframes, css } from "styled-components";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import UploadOutlinedIcon from "@mui/icons-material/UploadOutlined";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import ImageIcon from "@mui/icons-material/Image";
import { CircularProgress } from "@mui/material";
import {
  addProductImage,
  deleteProductImage,
  getProductImages,
  editProductImage,
} from "../config/productImagesApi";
import { getProducts } from "../config/productsApi";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

// Animation keyframes
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const slideIn = keyframes`
  from { transform: translateX(-10px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

// Common styles
const buttonStyles = css`
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }
`;

// Styled components
const PageContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const BackButton = styled.div`
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.text};
  cursor: pointer;
  margin-bottom: 1.5rem;
  font-size: 1rem;
  width: fit-content;
  animation: ${slideIn} 0.3s ease;

  svg {
    margin-right: 8px;
    font-size: 1.2rem;
  }

  &:hover {
    color: ${({ theme }) => theme.primary};
  }
`;

const Header = styled.div`
  margin-bottom: 2rem;
  animation: ${fadeIn} 0.4s ease-out;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1.1rem;
  margin-bottom: 0.5rem;

  strong {
    color: ${({ theme }) => theme.text};
    font-weight: 600;
  }
`;

const InfoText = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
`;

const ImagesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1.5rem;
  animation: ${fadeIn} 0.6s ease-out;

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const ImageCard = styled.div`
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  overflow: hidden;
  background-color: ${({ theme }) => theme.background};
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.05);
  }
`;

const ImageContainer = styled.div`
  position: relative;
  aspect-ratio: 1 / 1;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f8f9fa"};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ImagePreview = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 0.5rem;
`;

const EmptyImageContainer = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.textSecondary || "#9ca3af"};

  svg {
    font-size: 2.5rem;
    margin-bottom: 0.5rem;
  }
`;

const EmptyText = styled.span`
  font-size: 0.875rem;
`;

const CardActions = styled.div`
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const ImageInfo = styled.div`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.5rem;
`;

const UploadButton = styled.button`
  ${buttonStyles}
  background-color: ${({ theme }) => theme.primary};
  color: white;
  padding: 0.75rem 1rem;
  gap: 0.5rem;
  width: 100%;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary};
  }
`;

const DeleteButton = styled.button`
  ${buttonStyles}
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background-color: ${({ theme }) => theme.errorBackground || "#ff5252"};
  color: white;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  opacity: 0.9;

  &:hover {
    opacity: 1;
    background-color: ${({ theme }) => theme.errorBackground || "#d32f2f"};
  }
`;

const HiddenInput = styled.input`
  display: none;
`;

const UploadingOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  z-index: 10;
`;

const UploadStatusText = styled.div`
  margin-top: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
`;

const StatusIcon = styled.div<{ success?: boolean }>`
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: ${({ success, theme }) =>
    success ? theme.successBackground : theme.errorBackground};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  animation: ${pulse} 1s ease-in-out;
`;

const LoadingWrapper = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 50vh;
  gap: 1rem;
`;

const LoadingText = styled.div`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1rem;
`;

const ErrorMessage = styled.div`
  padding: 2rem;
  text-align: center;
  background-color: ${({ theme }) => theme.errorBackground || "#ffebee"};
  border-radius: 12px;
  color: ${({ theme }) => theme.errorText || "#d32f2f"};
  margin: 2rem auto;
  max-width: 600px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;

  svg {
    font-size: 3rem;
  }
`;

const ErrorTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
`;

const GoBackButton = styled.button`
  ${buttonStyles}
  background-color: ${({ theme }) => theme.buttonSecondary || "#f0f0f0"};
  color: ${({ theme }) => theme.text};
  padding: 0.75rem 1.5rem;
  margin-top: 1rem;
`;

// Main component
const MAX_IMAGES = 8;

type ProductImage = {
  image_id?: number;
  sort_order: number;
  alt_text: string | null;
  image_base64?: string;
};

type UploadStatus = {
  [key: number]: {
    loading: boolean;
    success?: boolean;
    error?: boolean;
  };
};

export default function ProductImages() {
  const { productId: productIdParam } = useParams<{ productId: string }>();
  const productId = Number(productIdParam);
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [productName, setProductName] = useState<string | null | undefined>(
    undefined
  );
  const [images, setImages] = useState<ProductImage[]>([]);
  const [files, setFiles] = useState<(File | null)[]>(
    Array(MAX_IMAGES).fill(null)
  );
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigateWithScroll();

  useEffect(() => {
    const fetchProductAndImages = async () => {
      try {
        setLoading(true);
        const products = await getProducts();
        const match = products.find((p: any) => p.product_id === productId);

        if (!match) {
          setProductName(null);
          setLoading(false);
          return;
        }

        setProductName(match.name);
        const imgs = await getProductImages(productId);
        setImages(imgs);
      } catch (err) {
        console.error("Error fetching product/images:", err);
        setProductName(null);
      } finally {
        setLoading(false);
      }
    };

    if (productId) fetchProductAndImages();
  }, [productId]);

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1]);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = (file: File, index: number) => {
    const newFiles = [...files];
    newFiles[index] = file;
    setFiles(newFiles);
    uploadImage(index, file);
  };

  const uploadImage = async (index: number, file: File) => {
    // Update upload status to loading
    setUploadStatus((prev) => ({
      ...prev,
      [index]: { loading: true },
    }));

    try {
      const base64 = await convertToBase64(file);
      const existingImage = images.find((img) => img.sort_order === index);

      const payload = {
        product_id: productId,
        sort_order: index,
        alt_text: `${productName} - Image ${index + 1}`,
        image_base64: base64,
      };

      if (existingImage?.image_id) {
        await editProductImage(existingImage.image_id, payload);
      } else {
        await addProductImage(productId, payload);
      }

      const updatedImages = await getProductImages(productId);
      setImages(updatedImages);

      // Update upload status to success
      setUploadStatus((prev) => ({
        ...prev,
        [index]: { loading: false, success: true },
      }));

      // Clear success status after 3 seconds
      setTimeout(() => {
        setUploadStatus((prev) => {
          const newStatus = { ...prev };
          if (newStatus[index]) {
            delete newStatus[index];
          }
          return newStatus;
        });
      }, 3000);
    } catch (err) {
      console.error("Upload failed:", err);

      // Update upload status to error
      setUploadStatus((prev) => ({
        ...prev,
        [index]: { loading: false, error: true },
      }));

      // Clear error status after 3 seconds
      setTimeout(() => {
        setUploadStatus((prev) => {
          const newStatus = { ...prev };
          if (newStatus[index]) {
            delete newStatus[index];
          }
          return newStatus;
        });
      }, 3000);
    }
  };

  const handleDelete = async (imageId?: number, index?: number) => {
    if (!imageId) return;

    try {
      // Update upload status to loading
      if (index !== undefined) {
        setUploadStatus((prev) => ({
          ...prev,
          [index]: { loading: true },
        }));
      }

      await deleteProductImage(imageId);

      // Update UI immediately after deletion
      const updatedImages = images.filter((img) => img.image_id !== imageId);
      setImages(updatedImages);

      // Clear corresponding file preview
      const deletedImage = images.find((img) => img.image_id === imageId);
      if (deletedImage) {
        const newFiles = [...files];
        newFiles[deletedImage.sort_order] = null;
        setFiles(newFiles);
      }

      // Clear upload status
      if (index !== undefined) {
        setUploadStatus((prev) => {
          const newStatus = { ...prev };
          delete newStatus[index];
          return newStatus;
        });
      }
    } catch (err) {
      console.error("Error deleting image:", err);

      // Update upload status to error
      if (index !== undefined) {
        setUploadStatus((prev) => ({
          ...prev,
          [index]: { loading: false, error: true },
        }));

        // Clear error status after 3 seconds
        setTimeout(() => {
          setUploadStatus((prev) => {
            const newStatus = { ...prev };
            if (newStatus[index]) {
              delete newStatus[index];
            }
            return newStatus;
          });
        }, 3000);
      }
    }
  };

  if (loading) {
    return (
      <LoadingWrapper>
        <CircularProgress size={40} />
        <LoadingText>Loading product images...</LoadingText>
      </LoadingWrapper>
    );
  }

  if (productName === null) {
    return (
      <ErrorMessage>
        <ErrorOutlineIcon />
        <ErrorTitle>Invalid Product</ErrorTitle>
        <p>
          The product you're looking for doesn't exist or you don't have
          permission to access it.
        </p>
        <GoBackButton onClick={() => navigate("/admin/products")}>
          Go Back to Products
        </GoBackButton>
      </ErrorMessage>
    );
  }

  return (
    <PageContainer>
      <BackButton
        onClick={() => navigate(`/admin/products/manage?id=${productId}`)}
      >
        <ArrowBackIcon /> Back to Product
      </BackButton>

      <Header>
        <Title>Product Images</Title>
        <Subtitle>
          Manage images for <strong>{productName}</strong>
        </Subtitle>
        <InfoText>
          Upload up to {MAX_IMAGES} images. First image will be used as the main
          product image.
        </InfoText>
      </Header>

      <ImagesGrid>
        {Array.from({ length: MAX_IMAGES }).map((_, index) => {
          const existingImage = images.find((img) => img.sort_order === index);
          const previewUrl = existingImage?.image_base64
            ? `data:image/jpeg;base64,${existingImage.image_base64}`
            : null;
          const filePreview =
            files[index] && URL.createObjectURL(files[index]!);
          const status = uploadStatus[index];

          return (
            <ImageCard key={index}>
              <ImageContainer>
                {previewUrl ? (
                  <>
                    <ImagePreview src={previewUrl} alt={`Image ${index + 1}`} />
                    <DeleteButton
                      onClick={() =>
                        handleDelete(existingImage?.image_id, index)
                      }
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </DeleteButton>
                  </>
                ) : filePreview ? (
                  <ImagePreview src={filePreview} alt="Preview" />
                ) : (
                  <EmptyImageContainer>
                    <ImageIcon />
                    <EmptyText>No image</EmptyText>
                  </EmptyImageContainer>
                )}

                {status?.loading && (
                  <UploadingOverlay>
                    <CircularProgress size={30} color="inherit" />
                    <UploadStatusText>
                      {previewUrl ? "Updating..." : "Uploading..."}
                    </UploadStatusText>
                  </UploadingOverlay>
                )}

                {status?.success && (
                  <StatusIcon success>
                    <CheckCircleIcon fontSize="small" />
                  </StatusIcon>
                )}

                {status?.error && (
                  <StatusIcon>
                    <ErrorOutlineIcon fontSize="small" />
                  </StatusIcon>
                )}
              </ImageContainer>

              <CardActions>
                <ImageInfo>
                  {index === 0 ? "Main Image" : `Image ${index + 1}`}
                </ImageInfo>

                <HiddenInput
                  type="file"
                  accept=".png,.jpg,.jpeg"
                  ref={(ref) => (fileInputRefs.current[index] = ref)}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileChange(file, index);
                  }}
                />

                <UploadButton
                  onClick={() => fileInputRefs.current[index]?.click()}
                  disabled={!!status?.loading}
                >
                  <UploadOutlinedIcon fontSize="small" />
                  {previewUrl ? "Replace Image" : "Upload Image"}
                </UploadButton>
              </CardActions>
            </ImageCard>
          );
        })}
      </ImagesGrid>
    </PageContainer>
  );
}
