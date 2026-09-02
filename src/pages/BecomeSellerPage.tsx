import React from 'react';
import { SellerRegistrationPage } from './SellerRegistrationPage';
import { CategoryItem, Product } from '../types';

interface BecomeSellerPageProps {
  categories?: CategoryItem[];
  setActiveTab: (tab: string) => void;
  setSelectedStoreSlug?: (slug: string) => void;
  onSelectProduct?: (product: Product) => void;
}

export const BecomeSellerPage: React.FC<BecomeSellerPageProps> = ({ 
  categories, 
  setActiveTab,
  setSelectedStoreSlug,
  onSelectProduct
}) => {
  return (
    <SellerRegistrationPage 
      categories={categories} 
      setActiveTab={setActiveTab} 
      setSelectedStoreSlug={setSelectedStoreSlug}
      onSelectProduct={onSelectProduct}
    />
  );
};

export default BecomeSellerPage;
