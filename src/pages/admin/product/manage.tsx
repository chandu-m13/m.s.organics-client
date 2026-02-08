import ProductManagement from '../../../components/admin/product/ProductManagement';

type Product = {
  id: number;
  name: string;
  description: string;
  price_per_kg: number;
  is_active: boolean;
  image?: { id: number; name: string; source_url: string };
};


export default function ProductManage() {
  return (
    <div className="container mx-auto py-2">
      <ProductManagement />
    </div>
  );
}


