// src/pages/CustomerUsers.tsx
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import CircularProgress from "@mui/material/CircularProgress";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import {
  createCustomerUserApi,
  deleteCustomerUserApi,
  getAllCustomersApi,
  updateCustomerUserApi,
} from "../config/adminUsersApi";
import { Skeleton } from "@mui/material";

interface CustomerUser {
  user_id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  role: string;
  last_login: string;
  created_at: string;
  is_verified: number;
}

interface FormData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone: string;
  role?: string;
}

const CustomerUsers = () => {
  const [customers, setCustomers] = useState<CustomerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    phone: "",
    role: "customer",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await getAllCustomersApi();
      setCustomers(data);
    } catch (err) {
      setError("Failed to fetch customer users");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
      email: "",
      password: "",
      first_name: "",
      last_name: "",
      phone: "",
      role: "customer",
    });
    setIsEditing(false);
    setCurrentUserId(null);
    setError("");
    setSuccess("");
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (customer: CustomerUser) => {
    setFormData({
      email: customer.email,
      password: "", // We don't show or edit passwords
      first_name: customer.first_name,
      last_name: customer.last_name,
      phone: customer.phone || "",
      role: customer.role,
    });
    setCurrentUserId(customer.user_id);
    setIsEditing(true);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const { email, password, phone } = formData;

    // Regex patterns
    const phoneRegex =
      /^(\+?\d{1,3}[-.\s]?|\()?(\d{3})(\)|[-.\s])?\d{3}[-.\s]?\d{4}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;
    // At least 8 characters, 1 letter, and 1 number

    // Validations
    if (!emailRegex.test(email)) {
      setError("Invalid email address");
      return;
    }

    if (!phoneRegex.test(phone)) {
      setError("Invalid phone number format");
      return;
    }

    if (!isEditing && !passwordRegex.test(password)) {
      setError(
        "Password must be at least 8 characters long and include both letters and numbers"
      );
      return;
    }

    try {
      if (isEditing && currentUserId) {
        const { password, ...updateData } = formData;
        await updateCustomerUserApi(currentUserId, updateData);
        setSuccess("User updated successfully");
      } else {
        await createCustomerUserApi(formData);
        setSuccess("User created successfully");
      }

      await fetchCustomers();
      setTimeout(() => setShowModal(false), 1500);
    } catch (err) {
      setError(isEditing ? "Failed to update user" : "Failed to create user");
      console.error(err);
    }
  };

  const handleDelete = async (userId: number) => {
    try {
      await deleteCustomerUserApi(userId);
      setCustomers(customers.filter((customer) => customer.user_id !== userId));
      setSuccess("User deleted successfully");
    } catch (err) {
      setError("Failed to delete user");
      console.error(err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError("");
        setSuccess("");
      }, 5000);

      return () => clearTimeout(timer); // Clean up on unmount or if message changes early
    }
  }, [error, success]);

  return (
    <Container>
      <HeaderRow>
        <Title>Customer Users</Title>
        <AddButton onClick={openAddModal}>
          <AddIcon fontSize="small" /> Add Customer User
        </AddButton>
      </HeaderRow>

      {error && <ErrorMessage>{error}</ErrorMessage>}
      {success && <SuccessMessage>{success}</SuccessMessage>}

      {loading ? (
        <TableContainer>
          <Table>
            <thead>
              <tr>
                <th>
                  <Skeleton width="150px" />
                </th>
                <th>
                  <Skeleton width="200px" />
                </th>
                <th>
                  <Skeleton width="100px" />
                </th>
                <th>
                  <Skeleton width="150px" />
                </th>
                <th>
                  <Skeleton width="150px" />
                </th>
                <th>
                  <Skeleton width="150px" />
                </th>
                <th>
                  <Skeleton width="150px" />
                </th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }).map((_, index) => (
                <tr key={index}>
                  <td>
                    <Skeleton variant="text" width="100px" />
                  </td>
                  <td>
                    <Skeleton variant="text" width="200px" />
                  </td>
                  <td>
                    <Skeleton
                      variant="rectangular"
                      width="100px"
                      height="30px"
                    />
                  </td>
                  <td>
                    <Skeleton variant="text" width="120px" />
                  </td>
                  <td>
                    <Skeleton variant="text" width="120px" />
                  </td>
                  <td>
                    <Skeleton variant="text" width="150px" />
                  </td>
                  <td>
                    <Skeleton
                      variant="rectangular"
                      width="120px"
                      height="30px"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableContainer>
      ) : (
        <TableContainer>
          <Table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Phone</th>
                <th>Last Login</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={7}>No customer users found</td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.user_id}>
                    <td>
                      {customer.first_name} {customer.last_name}
                    </td>
                    <td>{customer.email}</td>
                    <td>
                      <RoleBadge role={customer.role}>
                        {customer.role}
                      </RoleBadge>
                    </td>
                    <td>{customer.phone || "—"}</td>
                    <td>
                      {customer.last_login
                        ? formatDate(customer.last_login)
                        : "—"}
                    </td>
                    <td>{formatDate(customer.created_at)}</td>
                    <td>
                      <ActionButtons>
                        <ActionButton
                          type="edit"
                          onClick={() => openEditModal(customer)}
                        >
                          <EditIcon fontSize="small" />
                        </ActionButton>
                        <ActionButton
                          type="delete"
                          onClick={() => {
                            setCurrentUserId(customer.user_id);
                            setShowDeleteConfirm(true);
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </ActionButton>
                      </ActionButtons>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </TableContainer>
      )}
      {showDeleteConfirm && (
        <DeleteModalOverlay>
          <DeleteModalContainer>
            <DeleteModalTitle>Confirm Delete</DeleteModalTitle>
            <DeleteModalMessage>
              Are you sure you want to delete this user? This action cannot be
              undone.
            </DeleteModalMessage>
            <DeleteModalActions>
              <CancelDeleteButton onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </CancelDeleteButton>
              <ConfirmDeleteButton
                onClick={async () => {
                  if (currentUserId) {
                    await handleDelete(currentUserId);
                    setShowDeleteConfirm(false);
                  }
                }}
              >
                Yes, Delete User
              </ConfirmDeleteButton>
            </DeleteModalActions>
          </DeleteModalContainer>
        </DeleteModalOverlay>
      )}
      {showModal && (
        <ModalOverlay>
          <Modal>
            <ModalHeader>
              <h3>{isEditing ? "Edit Customer User" : "Add Customer User"}</h3>
              <CloseButton onClick={() => setShowModal(false)}>
                <CloseIcon fontSize="small" />
              </CloseButton>
            </ModalHeader>

            <ModalContent>
              <form onSubmit={handleSubmit}>
                <FormRow>
                  <FormGroup>
                    <label htmlFor="first_name">First Name</label>
                    <input
                      type="text"
                      id="first_name"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                  <FormGroup>
                    <label htmlFor="last_name">Last Name</label>
                    <input
                      type="text"
                      id="last_name"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                </FormRow>

                <FormGroup>
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={isEditing} // Disable email input in edit mode
                    required
                  />
                </FormGroup>

                {!isEditing && (
                  <FormGroup>
                    <label htmlFor="password">Password</label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required={!isEditing}
                    />
                  </FormGroup>
                )}

                <FormGroup>
                  <label htmlFor="phone">Phone</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone || ""}
                    onChange={handleInputChange}
                  />
                </FormGroup>

                <FormGroup>
                  <label htmlFor="role">Role</label>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    disabled={isEditing} // Disable role selection in edit mode
                    required
                  >
                    <option value="customer">Customer</option>
                  </select>
                </FormGroup>

                {error && <ErrorMessage>{error}</ErrorMessage>}
                {success && <SuccessMessage>{success}</SuccessMessage>}

                <ButtonGroup>
                  <CancelDeleteButton
                    type="button"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </CancelDeleteButton>
                  <SubmitButton type="submit">
                    {isEditing ? "Update User" : "Create User"}
                  </SubmitButton>
                </ButtonGroup>
              </form>
            </ModalContent>
          </Modal>
        </ModalOverlay>
      )}
    </Container>
  );
};

export default CustomerUsers;

const Container = styled.div`
  max-width: 1200px;
  margin: 2rem auto;
  padding: 0 1rem;

  @media (max-width: 640px) {
    padding: 0 0.5rem;
  }
`;

const HeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const Title = styled.h2`
  font-size: 1.75rem;
  color: ${({ theme }) => theme.text};
  margin: 0;
`;

const AddButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  background: ${({ theme }) => theme.primary};
  color: white;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px ${({ theme }) => theme.primary + "40"};

  &:hover {
    background: ${({ theme }) => theme.buttonHoverPrimary || theme.primary};
    transform: translateY(-2px);
    box-shadow: 0 4px 12px ${({ theme }) => theme.primary + "60"};
  }

  &:active {
    transform: translateY(0);
  }

  svg {
    font-size: 20px;
  }
`;

const TableContainer = styled.div`
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  background: ${({ theme }) => theme.background};
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 1rem;

  @media (max-width: 768px) {
    padding-bottom: 1rem;
  }
`;

const Table = styled.table`
  width: 100%;
  min-width: 700px; /* Ensures scroll for small screens */
  border-collapse: collapse;

  th,
  td {
    padding: 0.75rem 1rem;
    text-align: left;
    border-bottom: 1px solid ${({ theme }) => theme.border};
    white-space: nowrap; /* Keeps columns from breaking text weirdly */
    color: ${({ theme }) => theme.text};
  }

  th {
    background-color: ${({ theme }) => theme.backgroundTertiary};
    font-weight: 600;
    color: ${({ theme }) => theme.textSecondary};
    position: sticky;
    top: 0;
  }

  tr:last-child td {
    border-bottom: none;
  }

  tr:hover td {
    background-color: ${({ theme }) => theme.backgroundSecondary};
  }
`;

const RoleBadge = styled.span<{ role: string }>`
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
  background-color: ${(props) =>
    props.role === "super_admin" ? "#fef3c7" : "#e0f2fe"};
  color: ${(props) => (props.role === "super_admin" ? "#92400e" : "#0369a1")};
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.75rem;
`;

const ActionButton = styled.button<{ type?: "edit" | "delete" }>`
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 4px;
  color: ${({ theme, type }) =>
    type === "delete" ? theme.errorBackground : theme.buttonPrimary};
`;

const ErrorMessage = styled.div`
  background-color: ${({ theme }) => theme.errorBackground};
  color: ${({ theme }) => theme.errorText};
  padding: 0.75rem;
  border-radius: 6px;
  margin-bottom: 1rem;
`;

const SuccessMessage = styled.div`
  background-color: ${({ theme }) => theme.successBackground};
  color: ${({ theme }) => theme.successText};
  padding: 0.75rem;
  border-radius: 6px;
  margin-bottom: 1rem;
`;

const Loader = styled.div`
  text-align: center;
  padding: 2rem;
  color: ${({ theme }) => theme.primary};
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const Modal = styled.div`
  background-color: ${({ theme }) => theme.background};
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
`;

const ModalHeader = styled.div`
  padding: 1.25rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-size: 1.25rem;
    color: ${({ theme }) => theme.text};
  }
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.textSecondary};
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.text};
  }
`;

const ModalContent = styled.div`
  padding: 1.5rem;
  overflow-y: auto;

  form {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  label {
    font-weight: 500;
    color: ${({ theme }) => theme.textSecondary};
  }

  input,
  select {
    padding: 0.75rem;
    border: 1px solid ${({ theme }) => theme.border};
    border-radius: 6px;
    font-size: 1rem;
    background-color: ${({ theme }) => theme.inputBackground};
    color: ${({ theme }) => theme.text};
    transition: border-color 0.2s;

    &:focus {
      outline: none;
      border-color: ${({ theme }) => theme.primary};
    }

    &:disabled {
      background-color: ${({ theme }) =>
        theme.disabledBackground}; /* Change this to a light gray or other color */
      color: ${({ theme }) =>
        theme.disabledText}; /* Change text color when disabled */
      border-color: ${({ theme }) =>
        theme.disabledBorder}; /* Change border color when disabled */
      cursor: not-allowed; /* Make cursor indicate disabled state */
    }
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
`;

const Button = styled.button`
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
`;

const CancelButton = styled(Button)`
  background-color: ${({ theme }) => theme.errorBackground};
  color: ${({ theme }) => theme.textSecondary};

  &:hover {
    background-color: ${({ theme }) => theme.errorHoverBackground};
  }
`;

const SubmitButton = styled.button`
  flex: 1;
  background-color: ${({ theme }) => theme.successBackground || "#e53e3e"};
  color: white;
  padding: 14px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.successHoverBackground};
  }
`;

const DeleteModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
`;

const DeleteModalContainer = styled.div`
  background: ${({ theme }) => theme.backgroundSecondary || "#fff"};
  padding: 32px;
  border-radius: 20px;
  max-width: 450px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  animation: fadeIn 0.3s ease;

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  @media (max-width: 768px) {
    padding: 24px;
    width: 85%;
  }
`;

const DeleteModalTitle = styled.h3`
  margin-bottom: 16px;
  font-size: 1.5rem;
  color: ${({ theme }) => theme.text};
  text-align: center;
`;

const DeleteModalMessage = styled.p`
  margin-bottom: 24px;
  color: ${({ theme }) => theme.textSecondary || "#666"};
  text-align: center;
  font-size: 15px;
  line-height: 1.5;
`;

const DeleteModalActions = styled.div`
  display: flex;
  gap: 16px;

  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

const ConfirmDeleteButton = styled.button`
  flex: 1;
  background-color: ${({ theme }) => theme.errorBackground || "#e53e3e"};
  color: white;
  padding: 14px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.errorHoverBackground};
  }
`;

const CancelDeleteButton = styled.button`
  flex: 1;
  background-color: ${({ theme }) => theme.buttonSecondary};
  color: ${({ theme }) => theme.text};
  padding: 14px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonSecondary};
  }
`;

const LoaderContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100px; // Adjust height as needed
  color: ${({ theme }) => theme.primary}; // Customize spinner color if needed
`;
