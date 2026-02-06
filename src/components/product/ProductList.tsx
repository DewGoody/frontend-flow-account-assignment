import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Input,
  message,
  Modal,
  Popconfirm,
  Select,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { Edit, Plus, Search, ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";
import { productApi } from "../../services/api";
import type { Category, CreateProductDto, Product } from "../../types/product";
import { AddProductModal } from "./AddProductModal";
import { EditProductModal } from "./EditProductModal";

const { Text } = Typography;
const { Option } = Select;

export const ProductList: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<
    Category | undefined
  >();
  const [searchKeyword, setSearchKeyword] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const { data: products = [], isLoading: loading } = useQuery({
    queryKey: ["products", selectedCategory],
    queryFn: () => productApi.getAll(selectedCategory),
  });

  const filteredProducts = products.filter((p) => {
    if (!searchKeyword) return true;
    const lowerKeyword = searchKeyword.toLowerCase();
    return (
      p.name.toLowerCase().includes(lowerKeyword) ||
      p.sku.toLowerCase().includes(lowerKeyword)
    );
  });

  const createProductMutation = useMutation({
    mutationFn: (dto: CreateProductDto) => productApi.create(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      messageApi.success("เพิ่มสินค้าสำเร็จ");
    },
    onError: (error) => {
      console.error("Failed to create product:", error);
      messageApi.error("เพิ่มสินค้าล้มเหลว");
    },
  });

  const sellProductMutation = useMutation({
    mutationFn: (productId: string) => productApi.sell(productId, 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      messageApi.success("ขายสินค้าสำเร็จ");
    },
    onError: (error) => {
      console.error("Failed to sell product:", error);
      messageApi.error("ขายสินค้าล้มเหลว");
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: CreateProductDto }) =>
      productApi.update(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      messageApi.success("อัปเดตสินค้าสำเร็จ");
    },
    onError: (error) => {
      console.error("Failed to update product:", error);
      messageApi.error("อัปเดตสินค้าล้มเหลว");
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: (id: string) => productApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      messageApi.success("ลบสินค้าสำเร็จ");
    },
    onError: (error) => {
      console.error("Failed to delete product:", error);
      messageApi.error("ลบสินค้าล้มเหลว");
    },
  });

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (product: Product) => {
    Modal.confirm({
      title: "ลบสินค้า",
      content: `คุณแน่ใจหรือไม่ที่จะลบสินค้า "${product.name}"?`,
      okText: "ลบ",
      okType: "danger",
      cancelText: "ยกเลิก",
      onOk: async () => {
        await deleteProductMutation.mutateAsync(product.id);
      },
    });
  };

  const handleUpdateSubmit = async (dto: CreateProductDto) => {
    if (editingProduct) {
      await updateProductMutation.mutateAsync({ id: editingProduct.id, dto });
      setIsEditModalOpen(false);
      setEditingProduct(null);
    }
  };

  const handleAddSubmit = async (dto: CreateProductDto) => {
    await createProductMutation.mutateAsync(dto);
    setIsAddModalOpen(false);
  };

  const confirmSell = (productId: string) => {
    sellProductMutation.mutate(productId);
  };

  const columns: ColumnsType<Product> = [
    {
      title: "รหัสสินค้า (SKU)",
      dataIndex: "sku",
      key: "sku",
      sorter: (a, b) => a.sku.localeCompare(b.sku),
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: "ชื่อสินค้า",
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (text) => <Text>{text}</Text>,
    },
    {
      title: "หมวดหมู่",
      dataIndex: "category",
      key: "category",
      render: (category: Category) => {
        let color = "default";
        if (category === "อาหาร") color = "green";
        if (category === "เครื่องดื่ม") color = "blue";
        if (category === "เสื้อผ้า") color = "purple";
        if (category === "ของใช้") color = "orange";
        return <Tag color={color}>{category}</Tag>;
      },
    },
    {
      title: "ราคา",
      dataIndex: "price",
      key: "price",
      align: "right",
      sorter: (a, b) => a.price - b.price,
      render: (price) =>
        price.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }) + " ฿",
    },
    {
      title: "สต็อก",
      dataIndex: "stock",
      key: "stock",
      align: "right",
      sorter: (a, b) => a.stock - b.stock,
      render: (stock) => (
        <Text type={stock < 10 ? "danger" : undefined} strong={stock < 10}>
          {stock}
        </Text>
      ),
    },
    {
      title: "จัดการ",
      key: "actions",
      render: (_, record) => (
        <Popconfirm
          title="ขายสินค้า"
          description={`ยืนยันการขาย ${record.name} จำนวน 1 ชิ้น?`}
          onConfirm={() => confirmSell(record.id)}
          okText="ขาย"
          cancelText="ยกเลิก"
          disabled={record.stock <= 0}
        >
          <Button
            type="default"
            size="small"
            icon={<ShoppingCart size={14} />}
            disabled={record.stock <= 0 || sellProductMutation.isPending}
          >
            ขาย
          </Button>
        </Popconfirm>
      ),
    },
    {
      title: "อัปเดต/ลบ",
      key: "manage",
      render: (_, record) => (
        <div className="flex gap-2">
          <Button
            type="text"
            size="small"
            className="text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50"
            icon={<Edit size={16} />}
            onClick={() => handleEdit(record)}
          />
          <Button
            type="text"
            size="small"
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            icon={<Trash2 size={16} />}
            onClick={() => handleDeleteClick(record)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {contextHolder}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        {/* Antd Select for Filter */}
        <div className="min-w-[200px]">
          <Select
            placeholder="เลือกหมวดหมู่"
            allowClear
            style={{ width: "100%" }}
            onChange={(value) => setSelectedCategory(value)}
            value={selectedCategory}
          >
            <Option value="อาหาร">อาหาร</Option>
            <Option value="เครื่องดื่ม">เครื่องดื่ม</Option>
            <Option value="ของใช้">ของใช้</Option>
            <Option value="เสื้อผ้า">เสื้อผ้า</Option>
          </Select>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <Input
            prefix={<Search size={16} className="text-gray-400" />}
            placeholder="ค้นหาชื่อหรือ SKU..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            style={{ width: 250 }}
            allowClear
          />
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setIsAddModalOpen(true)}
          >
            เพิ่มสินค้า
          </Button>
        </div>
      </div>

      <Table
        columns={columns}
        dataSource={filteredProducts}
        rowKey="id"
        loading={loading}
        bordered
        rowClassName={(record) => (record.stock === 0 ? "bg-red-50" : "")}
        pagination={{ pageSize: 10 }}
        summary={(pageData) => {
          const totalProducts = pageData.length;
          const totalValue = pageData.reduce(
            (acc, curr) => acc + curr.price * curr.stock,
            0,
          );

          return (
            <Table.Summary.Row style={{ backgroundColor: "#dcfce7" }}>
              <Table.Summary.Cell index={0} colSpan={7}>
                <div className="flex justify-end items-center gap-6 px-4">
                  <Text className="text-gray-500 text-sm">
                    จำนวนสินค้าทั้งหมด{" "}
                    <Text strong className="text-gray-900">
                      {totalProducts}
                    </Text>{" "}
                    รายการ
                  </Text>
                  <div className="h-4 w-px bg-gray-300 mx-2" />
                  <Text className="text-gray-500 text-sm">
                    มูลค่าสินค้าคงเหลือรวม
                    <Text strong className="text-indigo-600 text-xs ml-2">
                      {totalValue.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                      <span className="text-xs ml-1 text-gray-500">฿</span>
                    </Text>
                  </Text>
                </div>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          );
        }}
      />

      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddSubmit}
        existingProducts={products}
      />

      {editingProduct && (
        <EditProductModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingProduct(null);
          }}
          onSubmit={handleUpdateSubmit}
          product={editingProduct}
        />
      )}
    </div>
  );
};
