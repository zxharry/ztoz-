import React from 'react';
import { SellerRegistrationPage } from './SellerRegistrationPage';
import { CategoryItem } from '../types';

interface BecomeSellerPageProps {
  categories?: CategoryItem[];
  setActiveTab: (tab: string) => void;
}

export const BecomeSellerPage: React.FC<BecomeSellerPageProps> = ({ categories, setActiveTab }) => {
  return <SellerRegistrationPage categories={categories} setActiveTab={setActiveTab} />;
};

export default BecomeSellerPage;
