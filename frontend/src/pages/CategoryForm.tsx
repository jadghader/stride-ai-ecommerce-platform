import React, { useEffect, useState } from "react";
import styled, { keyframes } from "styled-components";
import { useNavigate, useLocation } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import {
  getCategories,
  createCategories,
  updateCategories,
} from "../config/categoriesApi";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

const BackButton = styled.div`
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.text};
  cursor: pointer;
  margin-bottom: 1rem;
  font-size: 0.95rem;

  svg {
    margin-right: 8px;
    font-size: 1.2rem;
  }

  &:hover {
    opacity: 0.8;
  }
`;

// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

// Layout
const CategoryFormContainer = styled.div`
  max-width: 600px;
  margin: 3rem auto;
  background: ${({ theme }) => theme.background};
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  animation: ${fadeIn} 0.4s ease-in;
`;

// Title
const Title = styled.h2`
  font-size: 1.8rem;
  margin-bottom: 1.5rem;
  color: ${({ theme }) => theme.text};
`;

// Form
const FormGroup = styled.div`
  margin-bottom: 1.5rem;
  position: relative;
`;

const Label = styled.label`
  font-size: 0.95rem;
  color: ${({ theme }) => theme.textSecondary};
  display: block;
  margin-bottom: 0.5rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  font-size: 1rem;
  color: ${({ theme }) => theme.textDark};
  background: ${({ theme }) => theme.inputBackground};
  &:focus {
    border-color: ${({ theme }) => theme.primary};
    outline: none;
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  font-size: 1rem;
  color: ${({ theme }) => theme.textDark};
  background: ${({ theme }) => theme.inputBackground};
  resize: vertical;
  min-height: 120px;
  &:focus {
    border-color: ${({ theme }) => theme.primary};
    outline: none;
  }
`;

// File upload
const FileInput = styled.input`
  display: none;
`;

const FileLabel = styled.label`
  display: inline-block;
  padding: 0.75rem 1rem;
  background: ${({ theme }) => theme.backgroundSecondary};
  border: 1px dashed ${({ theme }) => theme.border};
  border-radius: 10px;
  cursor: pointer;
  width: 100%;
  text-align: center;
  color: ${({ theme }) => theme.text};
  transition: 0.2s;
  &:hover {
    background: ${({ theme }) => theme.backgroundTertiary};
  }
`;

const Button = styled.button`
  width: 100%;
  padding: 0.85rem;
  font-size: 1rem;
  font-weight: 600;
  background-color: ${({ theme }) => theme.buttonPrimary};
  color: ${({ theme }) => theme.buttonTextPrimary};
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary};
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }

  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
`;

// Snackbar
const Snackbar = styled.div<{ success: boolean }>`
  margin-top: 0.5rem;
  padding: 1rem;
  border-radius: 10px;
  text-align: center;
  background-color: ${({ success, theme }) =>
    success ? theme.successBackground : theme.errorBackground};
  color: ${({ theme }) => theme.buttonTextPrimary};
`;

const CategoryForm = () => {
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    message: string;
    success: boolean;
  } | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryId, setCategoryId] = useState<number | null>(null);

  const navigate =  useNavigateWithScroll();
  const location = useLocation();

  useEffect(() => {
    if (snackbar) {
      const timeout = setTimeout(() => setSnackbar(null), 3000);
      return () => clearTimeout(timeout);
    }
  }, [snackbar]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await getCategories();
      setCategories(data);
    } catch {
      setSnackbar({ message: "Failed to fetch categories", success: false });
    } finally {
      setLoading(false);
    }
  };

  const fetchCategoryData = () => {
    const category = categories.find((cat) => cat.category_id === categoryId);
    if (category) {
      setCategoryName(category.name);
      setDescription(category.description);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && !["image/png", "image/jpeg", "image/jpg"].includes(file.type)) {
      setSnackbar({
        message: "Only PNG, JPG or JPEG files allowed",
        success: false,
      });
      return;
    }
    setImage(file || null);
  };

  const convertImageToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64Data = result.replace(/^data:image\/[a-z]+;base64,/, "");
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async () => {
    if (loading) return;
    if (!categoryName.trim()) {
      setSnackbar({
        message: "Please fill all required fields",
        success: false,
      });
      return;
    }

    try {
      setLoading(true);
      let imageData = "";

      if (image) imageData = await convertImageToBase64(image);

      const categoryData = {
        name: categoryName,
        description,
        image_data: imageData || undefined,
      };

      if (categoryId === null) {
        await createCategories(categoryData);
        setSnackbar({
          message: "Category created successfully",
          success: true,
        });
      } else {
        await updateCategories(categoryId, categoryData);
        setSnackbar({
          message: "Category updated successfully",
          success: true,
        });
      }

      setTimeout(() => navigate("/admin/categories"), 500);
    } catch {
      setSnackbar({ message: "Something went wrong", success: false });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get("id");
    if (id) setCategoryId(Number(id));
  }, [location]);

  useEffect(() => {
    if (categoryId !== null && categories.length > 0) fetchCategoryData();
  }, [categoryId, categories]);

  return (
    <CategoryFormContainer>
      <BackButton onClick={() => navigate("/admin/categories")}>
        <ArrowBackIcon /> Back to Categories
      </BackButton>
      <Title>{categoryId ? "Edit Category" : "Add Category"}</Title>
      <FormGroup>
        <Label>Category Name</Label>
        <Input
          type="text"
          value={categoryName}
          onChange={(e) => setCategoryName(e.target.value)}
          placeholder="Enter category name"
        />
      </FormGroup>
      <FormGroup>
        <Label>Description</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter category description"
        />
      </FormGroup>
      <FormGroup>
        <Label>Category Image</Label>
        <FileLabel htmlFor="imageUpload">
          {image ? image.name : "Click to select an image"}
        </FileLabel>
        <FileInput
          id="imageUpload"
          type="file"
          accept=".png,.jpg,.jpeg"
          onChange={handleImageChange}
        />
      </FormGroup>
      <Button onClick={handleSubmit} disabled={loading}>
        {loading ? (
          <CircularProgress size={24} color="inherit" />
        ) : categoryId ? (
          "Update Category"
        ) : (
          "Add Category"
        )}
      </Button>
      {snackbar && (
        <Snackbar success={snackbar.success}>{snackbar.message}</Snackbar>
      )}
    </CategoryFormContainer>
  );
};

export default CategoryForm;
