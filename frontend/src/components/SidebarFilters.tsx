import React, { useEffect, useState, useRef } from "react";
import styled, { keyframes } from "styled-components";
import { useSelector, useDispatch } from "react-redux";
import { getCategories } from "../config/categoriesApi";
import {
  Search,
  Close,
  FilterList,
  ArrowForwardIos,
  History,
  LocalOffer,
  Category as CategoryIcon,
} from "@mui/icons-material";
import { RootState } from "../store";
import { addSearchTerm } from "../store/searchSlice"; // Import action

// Types
interface SidebarFiltersProps {
  sortOption: string;
  setSortOption: React.Dispatch<React.SetStateAction<string>>;
  categoryIdFromQuery: number;
  setCategoryIdFromQuery: (id: number) => void;
  priceRange: {
    min: number;
    max: number;
  };
  setPriceRange: React.Dispatch<
    React.SetStateAction<{ min: number; max: number }>
  >;
  onSearch: (term: string) => void; // New prop for handling search
}

interface Category {
  category_id: number;
  name: string;
  description: string;
  image_data?: string;
}

const SidebarFilters: React.FC<SidebarFiltersProps> = ({
  sortOption,
  setSortOption,
  categoryIdFromQuery,
  setCategoryIdFromQuery,
  priceRange,
  setPriceRange,
  onSearch, // Destructure the new prop
}) => {
  const [minPrice, setMinPrice] = useState(priceRange.min.toString());
  const [maxPrice, setMaxPrice] = useState(priceRange.max.toString());
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSearch, setActiveSearch] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const recentSearches = useSelector(
    (state: RootState) => state.search.history
  );
  useEffect(() => {
    console.log(recentSearches); // Check if recentSearches is updated properly
  }, [recentSearches]); // Re-run effect when the history changes

  const dispatch = useDispatch();

  const addSearchToHistory = (term: string) => {
    if (term.trim()) {
      dispatch(addSearchTerm(term)); // This should update the history in Redux
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      }
    };

    fetchCategories();
  }, []);

  const sortOptions = [
    { label: "Featured", value: "featured" },
    { label: "A-Z", value: "name" },
    { label: "Price: Low to High", value: "priceLow" },
    { label: "Price: High to Low", value: "priceHigh" },
    { label: "In Stock", value: "inStock" },
  ];

  const handleApplyPrice = () => {
    const min = parseFloat(minPrice);
    const max = parseFloat(maxPrice);
    if (!isNaN(min) && !isNaN(max) && min <= max) {
      setPriceRange({ min, max });
    }
  };

  // Handle search term change with a delay to update history when user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim()) {
        addSearchToHistory(searchTerm); // Add the search term to history directly when user stops typing
        onSearch(searchTerm); // Trigger the search action in the parent component
      }
    }, 500); // 2 seconds delay after typing

    return () => clearTimeout(timer); // Clean up the timer if the search term changes before 2 seconds
  }, [searchTerm]);

  const handleSearchClick = (term: string) => {
    setSearchTerm(term); // Set the local search term
    addSearchToHistory(term); // Add the term to history in Redux
    onSearch(term); // Trigger the search action in the parent component
  };

  // Prevent form submission and handle Enter key
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // Prevent default form submission
    // Enter key functionality is disabled as per requirements
  };

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node) &&
        event.target !== document.getElementById("filter-toggle-btn")
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Prevent body scroll when modal is open on mobile
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  return (
    <>
      <ToggleButton
        id="filter-toggle-btn"
        onClick={() => setIsOpen(true)}
      >
        <FilterList />
      </ToggleButton>

      <Overlay
        visible={isOpen}
        ref={overlayRef}
        onClick={() => setIsOpen(false)}
      />

      <SidebarContainer open={isOpen} ref={sidebarRef}>
        <SidebarHeader>
          <SidebarTitle>Filter & Search</SidebarTitle>
          <CloseButton onClick={() => setIsOpen(false)}>
            <Close />
          </CloseButton>
        </SidebarHeader>

        <SearchSection>
          <SearchForm onSubmit={handleFormSubmit}>
            <SearchInputWrapper active={activeSearch}>
              <SearchIcon>
                <Search />
              </SearchIcon>
              <SearchInput
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value); // Update local state
                  onSearch(e.target.value); // Pass updated search term to parent
                }}
                onFocus={() => setActiveSearch(true)}
                onBlur={() => setTimeout(() => setActiveSearch(false), 200)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault(); // Prevent Enter key from submitting
                  }
                }}
              />
              {searchTerm && (
                <ClearButton
                  onClick={() => {
                    setSearchTerm("");
                    onSearch(""); // Clear the search filter
                  }}
                >
                  <Close fontSize="small" />
                </ClearButton>
              )}
            </SearchInputWrapper>
          </SearchForm>
        </SearchSection>

        {/* Only show section divider when there are recent searches */}
        {recentSearches.length > 0 && <SectionDivider />}

        {recentSearches.length > 0 && (
          <Section>
            <SectionHeader>
              <SectionTitle>
                <History fontSize="small" /> Recent Searches
              </SectionTitle>
            </SectionHeader>
            <RecentSearchList>
              {recentSearches.slice(0, 5).map((term: string, index: number) => (
                <RecentSearchItem
                  key={index}
                  onClick={() => handleSearchClick(term)}
                >
                  {term}
                </RecentSearchItem>
              ))}
            </RecentSearchList>
          </Section>
        )}

        {/* Always show section divider before Categories */}
        <SectionDivider />

        <Section>
          <SectionHeader>
            <SectionTitle>
              <CategoryIcon fontSize="small" /> Categories
            </SectionTitle>
          </SectionHeader>
          <CategoryList>
            <CategoryItem
              active={categoryIdFromQuery === 0}
              onClick={() => setCategoryIdFromQuery(0)}
            >
              All Products
            </CategoryItem>
            {categories.map((cat) => (
              <CategoryItem
                key={cat.category_id}
                active={cat.category_id === categoryIdFromQuery}
                onClick={() => setCategoryIdFromQuery(cat.category_id)}
              >
                {cat.name}
                <ArrowForwardIos style={{ fontSize: 12 }} />
              </CategoryItem>
            ))}
          </CategoryList>
        </Section>

        <SectionDivider />

        <Section>
          <SectionHeader>
            <SectionTitle>
              <LocalOffer fontSize="small" /> Price Range
            </SectionTitle>
          </SectionHeader>
          <PriceRangeContainer>
            <PriceInputGroup>
              <PriceInput>
                <CurrencySymbol>$</CurrencySymbol>
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  min="0"
                />
              </PriceInput>
              <PriceRangeDivider>-</PriceRangeDivider>
              <PriceInput>
                <CurrencySymbol>$</CurrencySymbol>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  min="0"
                />
              </PriceInput>
            </PriceInputGroup>
            <ApplyButton onClick={handleApplyPrice}>Apply</ApplyButton>
          </PriceRangeContainer>
        </Section>

        <SectionDivider />

        <Section>
          <SectionHeader>
            <SectionTitle>Sort By</SectionTitle>
          </SectionHeader>
          <SortOptionsContainer>
            {sortOptions.map((opt) => (
              <SortOption
                key={opt.value}
                active={opt.value === sortOption}
                onClick={() => setSortOption(opt.value)}
              >
                {opt.label}
              </SortOption>
            ))}
          </SortOptionsContainer>
        </Section>
      </SidebarContainer>
    </>
  );
};

export default SidebarFilters;

// Animations
const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const slideIn = keyframes`
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
`;

const SidebarContainer = styled.div<{ open: boolean }>`
  width: 100%;
  max-width: 320px;
  background: none;
  box-shadow: none;
  padding: 0;
  position: relative;
  overflow-x: hidden;
  background: ${({ theme }) => theme.cardBackground || "#fff"};
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
  padding: 1.5rem 2rem;

  @media (min-width: 769px) {
    position: relative;
    top: 0;
    left: 0;
    transform: none;
    height: auto; /* Let it grow based on content */
    overflow-y: visible; /* No scrollbar unless needed */
    border: none;
    border-radius: 16px;
    border: 1px solid ${({ theme }) => theme.border || "rgba(0, 0, 0, 0.08)"};
    margin: 0;
  }

  @media (max-width: 768px) {
    width: 85%;
    height: 100vh;
    overflow-y: auto; /* Enable scroll only for mobile */
    background: ${({ theme }) => theme.cardBackground || "#fff"};
    box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
    padding: 1.5rem;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 1000;
    transition: transform 0.3s ease;
    transform: translateX(${({ open }) => (open ? "0" : "-100%")});
    animation: ${({ open }) => (open ? slideIn : "none")} 0.3s ease;
  }
`;

const Overlay = styled.div<{ visible: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: ${({ visible }) => (visible ? "block" : "none")};
  animation: ${fadeIn} 0.3s ease;

  @media (min-width: 769px) {
    display: none;
  }
`;

const SidebarHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const SidebarTitle = styled.h3`
  font-size: 1.3rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.textSecondary};
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.backgroundSecondary || "#f5f5f7"};
  }

  @media (min-width: 769px) {
    display: none;
  }
`;

const ToggleButton = styled.button`
  position: fixed;
  bottom: 30px;
  right: 20px;
  background-color: ${({ theme }) => theme.buttonPrimary};
  color: white;
  border: none;
  padding: 12px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 998;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s ease, background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary || "#0056b3"};
    transform: scale(1.05);
  }

  @media (min-width: 769px) {
    display: none;
  }
`;

const Section = styled.div`
  margin-bottom: 1.5rem;
`;

const SectionHeader = styled.div`
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const SectionTitle = styled.h4`
  font-size: 1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  svg {
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const SectionDivider = styled.hr`
  border: none;
  height: 1px;
  background-color: ${({ theme }) => theme.border || "rgba(0, 0, 0, 0.08)"};
  margin: 1.5rem 0;
`;

// Search Styling
const SearchSection = styled.div`
  margin-bottom: 1.5rem;
`;

const SearchForm = styled.form`
  width: 100%;
`;

const SearchInputWrapper = styled.div<{ active: boolean }>`
  display: flex;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  align-items: center;
  background-color: ${({ theme, active }) =>
    active
      ? theme.backgroundSecondary || "#f5f5f7"
      : theme.backgroundSecondary || "#f5f5f7"};
  border-radius: 12px;
  padding: 0.5rem 1rem;
  transition: box-shadow 0.2s, border-color 0.2s;
  border: 1px solid
    ${({ theme, active }) =>
      active ? theme.primary || "#4361ee" : "transparent"};
  box-shadow: ${({ active }) =>
    active ? "0 4px 12px rgba(0, 0, 0, 0.08)" : "none"};
`;

const SearchIcon = styled.div`
  color: ${({ theme }) => theme.textSecondary};
  display: flex;
  align-items: center;
`;

const SearchInput = styled.input`
  flex: 1;
  border: none;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  background: transparent;
  padding: 0.5rem;
  font-size: 0.95rem;
  color: ${({ theme }) => theme.text};
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const ClearButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.textSecondary};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem;
  border-radius: 50%;

  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }
`;

// Recent searches styling
const RecentSearchList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const RecentSearchItem = styled.div`
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f5f5f7"};
  color: ${({ theme }) => theme.text};
  padding: 0.5rem 1rem;
  border-radius: 50px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.border || "rgba(0, 0, 0, 0.08)"};
  }
`;

// Categories styling
const CategoryList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const CategoryItem = styled.div<{ active: boolean }>`
  padding: 0.75rem 1rem;
  border-radius: 12px;
  font-size: 0.95rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.2s;
  background-color: ${({ active, theme }) =>
    active ? theme.primary || "#4361ee" : "transparent"};
  color: ${({ active, theme }) => (active ? "#fff" : theme.text)};
  font-weight: ${({ active }) => (active ? "600" : "normal")};

  svg {
    opacity: ${({ active }) => (active ? 1 : 0)};
    transition: opacity 0.2s;
  }

  &:hover {
    background-color: ${({ active, theme }) =>
      active
        ? theme.primary || "#4361ee"
        : theme.backgroundSecondary || "#f5f5f7"};

    svg {
      opacity: 1;
    }
  }
`;

// Price range styling
const PriceRangeContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const PriceInputGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const PriceInput = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f5f5f7"};
  border-radius: 12px;
  padding: 0 0.75rem;

  input {
    flex: 1;
    border: none;
    background: transparent;
    padding: 0.75rem 0.5rem;
    font-size: 0.95rem;
    color: ${({ theme }) => theme.text};
    outline: none;
    width: 100%;

    &::-webkit-inner-spin-button,
    &::-webkit-outer-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
  }
`;

const CurrencySymbol = styled.span`
  color: ${({ theme }) => theme.textSecondary};
  font-weight: 500;
`;

const PriceRangeDivider = styled.span`
  color: ${({ theme }) => theme.textSecondary};
  font-weight: 500;
`;

const ApplyButton = styled.button`
  background-color: ${({ theme }) => theme.primary || "#4361ee"};
  color: white;
  border: none;
  border-radius: 12px;
  padding: 0.75rem;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s, transform 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary || "#3a56d4"};
    transform: translateY(-2px);
  }
`;

// Sort options styling
const SortOptionsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const SortOption = styled.div<{ active: boolean }>`
  padding: 0.75rem 1rem;
  border-radius: 12px;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
  background-color: ${({ active, theme }) =>
    active ? theme.backgroundSecondary || "#f5f5f7" : "transparent"};
  color: ${({ theme }) => theme.text};
  font-weight: ${({ active }) => (active ? "600" : "normal")};
  border-left: 3px solid
    ${({ active, theme }) =>
      active ? theme.primary || "#4361ee" : "transparent"};

  &:hover {
    background-color: ${({ theme }) => theme.backgroundSecondary || "#f5f5f7"};
  }
`;
