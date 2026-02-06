import { Button, Form, Input, InputNumber, Modal, Select } from "antd";
import { useEffect, useState } from "react";
import type { CreateProductDto, Product } from "../../types/product";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (product: CreateProductDto) => Promise<void>;
  existingProducts?: Product[];
}

interface ProductFormValues {
  name: string;
  sku: string;
  category: CreateProductDto["category"];
  price: number | string;
  stock: number | string;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  existingProducts = [],
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [submittable, setSubmittable] = useState(false);
  const values = Form.useWatch([], form);

  useEffect(() => {
    form
      .validateFields({ validateOnly: true })
      .then(() => setSubmittable(true))
      .catch(() => setSubmittable(false));
  }, [values, form, isOpen]);

  useEffect(() => {
    if (isOpen) {
      form.resetFields();
      setSubmittable(false);
    }
  }, [isOpen, form]);

  const handleSubmit = async (values: ProductFormValues) => {
    setLoading(true);
    try {
      const submissionData: CreateProductDto = {
        name: values.name,
        sku: values.sku,
        category: values.category,
        price: Number(values.price),
        stock: Number(values.stock),
      };
      await onSubmit(submissionData);
      onClose();
    } catch {
      // Error handling is managed by parent or global message
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="เพิ่มสินค้าใหม่"
      open={isOpen}
      onCancel={onClose}
      footer={null}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{ category: "อาหาร" }}
      >
        <Form.Item
          name="name"
          label="ชื่อสินค้า"
          rules={[
            { required: true, message: "กรุณากรอกชื่อสินค้า" },
            { min: 3, message: "ชื่อสินค้าต้องมีอย่างน้อย 3 ตัวอักษร" },
          ]}
        >
          <Input placeholder="เช่น นมจืด" />
        </Form.Item>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item
            name="sku"
            label="SKU"
            rules={[
              { required: true, message: "กรุณากรอก SKU" },
              {
                validator: (_, value) => {
                  if (
                    value &&
                    existingProducts.some(
                      (p) => p.sku.toLowerCase() === value.toLowerCase(),
                    )
                  ) {
                    return Promise.reject(new Error("SKU นี้มีอยู่ในระบบแล้ว"));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input placeholder="SKU001" />
          </Form.Item>

          <Form.Item name="category" label="หมวดหมู่">
            <Select>
              <Select.Option value="อาหาร">อาหาร</Select.Option>
              <Select.Option value="เครื่องดื่ม">เครื่องดื่ม</Select.Option>
              <Select.Option value="ของใช้">ของใช้</Select.Option>
              <Select.Option value="เสื้อผ้า">เสื้อผ้า</Select.Option>
            </Select>
          </Form.Item>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item
            name="price"
            label="ราคา (บาท)"
            rules={[
              { required: true, message: "กรุณากรอกราคา" },
              {
                type: "number",
                min: 0.01,
                message: "ราคาต้องมากกว่า 0",
                transform: (value) => Number(value),
              },
            ]}
          >
            <InputNumber
              style={{ width: "100%" }}
              min={0}
              step={0.01}
              placeholder="0.00"
              controls={false}
              precision={2}
              stringMode
              formatter={(value) => {
                const str = `${value}`;
                const parts = str.split(".");
                if (parts.length > 1 && parts[1].length > 2) {
                  return `${parts[0]}.${parts[1].substring(0, 2)}`;
                }
                return str;
              }}
              onKeyPress={(event) => {
                if (!/[0-9.]/.test(event.key)) {
                  event.preventDefault();
                }
              }}
            />
          </Form.Item>

          <Form.Item
            name="stock"
            label="สต็อกสินค้า"
            rules={[
              { required: true, message: "กรุณากรอกจำนวนสต็อก" },
              {
                type: "integer",
                min: 0,
                message: "สต็อกต้องเป็นจำนวนเต็มบวก",
                transform: (value) => Number(value),
              },
            ]}
          >
            <InputNumber
              style={{ width: "100%" }}
              min={0}
              placeholder="จำนวน"
              precision={0}
              controls={false}
              onKeyPress={(event) => {
                if (!/[0-9]/.test(event.key)) {
                  event.preventDefault();
                }
              }}
            />
          </Form.Item>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
          <Button onClick={onClose} disabled={loading}>
            ยกเลิก
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            disabled={!submittable}
          >
            เพิ่มสินค้า
          </Button>
        </div>
      </Form>
    </Modal>
  );
};
