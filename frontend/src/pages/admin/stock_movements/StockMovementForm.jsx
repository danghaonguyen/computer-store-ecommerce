
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, ArrowLeftRight } from 'lucide-react';
import { toast } from 'react-toastify';

import adminStockMovementService from '../../../services/admin/adminStockMovementService';
import adminInventoryService from '../../../services/admin/adminInventoryService';
import { getSuppliers } from '../../../services/admin/adminSupplierService';

import './StockMovements.css';

const movementTypes = [
    { value: 'IN', label: 'Nhập kho' },
    { value: 'OUT', label: 'Xuất kho' },
    { value: 'ADJUSTMENT_IN', label: 'Điều chỉnh tăng' },
    { value: 'ADJUSTMENT_OUT', label: 'Điều chỉnh giảm' },
];

function StockMovementForm() {
    const navigate = useNavigate();

    const [inventories, setInventories] = useState([]);
    const [suppliers, setSuppliers] = useState([]);

    const [loadingInventories, setLoadingInventories] = useState(true);
    const [loadingSuppliers, setLoadingSuppliers] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({
        inventory_id: '',
        supplier_id: '',
        movement_type: 'IN',
        quantity: '',
        note: '',
    });

    useEffect(() => {
        const fetchInventories = async () => {
            try {
                const data = await adminInventoryService.getInventories();
                setInventories(data);
            } catch (error) {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể tải danh sách tồn kho.'
                );
            } finally {
                setLoadingInventories(false);
            }
        };

        const fetchSuppliers = async () => {
            try {
                const data = await getSuppliers();
                setSuppliers(data);
            } catch (error) {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể tải danh sách nhà cung cấp.'
                );
            } finally {
                setLoadingSuppliers(false);
            }
        };

        fetchInventories();
        fetchSuppliers();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.inventory_id) {
            toast.error('Vui lòng chọn tồn kho.');
            return;
        }

        if (!form.quantity || Number(form.quantity) <= 0) {
            toast.error('Số lượng phải lớn hơn 0.');
            return;
        }

        if (!Number.isInteger(Number(form.quantity))) {
            toast.error('Số lượng phải là số nguyên.');
            return;
        }

        if (form.movement_type === 'IN' && !form.supplier_id) {
            toast.error('Nhập kho bắt buộc phải chọn nhà cung cấp.');
            return;
        }

        const payload = {
            inventory_id: Number(form.inventory_id),
            supplier_id: form.supplier_id
                ? Number(form.supplier_id)
                : null,
            movement_type: form.movement_type,
            quantity: Number(form.quantity),
            note: form.note.trim() || null,
        };

        try {
            setSubmitting(true);

            const result =
                await adminStockMovementService.createStockMovement(payload);

            toast.success('Tạo giao dịch thành công!');

            setTimeout(() => {
                navigate(`/admin/stock-movements/${result.id}`);
            }, 500);
        } catch (error) {
            const detail = error.response?.data?.detail;

            const errorMessages = {
                'Inventory not found': 'Không tìm thấy tồn kho.',
                'Supplier not found': 'Không tìm thấy nhà cung cấp.',
                'Supplier is required for stock IN':
                    'Nhập kho bắt buộc phải chọn nhà cung cấp.',
                'Insufficient available inventory':
                    'Số lượng tồn kho khả dụng không đủ để xuất.',
            };

            toast.error(
                errorMessages[detail] ||
                detail ||
                'Không thể tạo giao dịch.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="stock-movement-page">
            <div className="stock-movement-header">
                <div>
                    <h1>Tạo giao dịch kho</h1>
                    <p>
                        Ghi nhận hoạt động nhập, xuất và điều chỉnh tồn kho
                    </p>
                </div>

                <Link
                    to="/admin/stock-movements"
                    className="movement-back-btn"
                >
                    <ArrowLeft size={17} />
                    Quay lại
                </Link>
            </div>

            <form
                className="stock-movement-form"
                onSubmit={handleSubmit}
            >
                <div className="movement-form-heading">
                    <div className="movement-form-heading-icon">
                        <ArrowLeftRight size={22} />
                    </div>

                    <div>
                        <h2>Thông tin giao dịch</h2>
                        <p>Vui lòng nhập đầy đủ thông tin bên dưới</p>
                    </div>
                </div>

                <div className="movement-form-grid">
                    <div className="movement-form-group">
                        <label>
                            Tồn kho <span>*</span>
                        </label>

                        <select
                            name="inventory_id"
                            value={form.inventory_id}
                            onChange={handleChange}
                            required
                            disabled={loadingInventories}
                        >
                            <option value="">
                                {loadingInventories
                                    ? 'Đang tải tồn kho...'
                                    : 'Chọn tồn kho'}
                            </option>

                            {inventories.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.id} - {item.product_name}
                                    {' / '}
                                    {item.variant_name}
                                    {' - SKU: '}
                                    {item.sku}
                                    {' (SL: '}
                                    {item.quantity}
                                    {')'}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="movement-form-group">
                        <label>
                            Loại giao dịch <span>*</span>
                        </label>

                        <select
                            name="movement_type"
                            value={form.movement_type}
                            onChange={handleChange}
                            required
                        >
                            {movementTypes.map((type) => (
                                <option
                                    key={type.value}
                                    value={type.value}
                                >
                                    {type.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="movement-form-group">
                        <label>
                            Nhà cung cấp
                            {form.movement_type === 'IN' && (
                                <span> *</span>
                            )}
                        </label>

                        <select
                            name="supplier_id"
                            value={form.supplier_id}
                            onChange={handleChange}
                            required={form.movement_type === 'IN'}
                            disabled={loadingSuppliers}
                        >
                            <option value="">
                                {loadingSuppliers
                                    ? 'Đang tải nhà cung cấp...'
                                    : 'Chọn nhà cung cấp'}
                            </option>

                            {suppliers.map((supplier) => (
                                <option
                                    key={supplier.id}
                                    value={supplier.id}
                                >
                                    {supplier.name}
                                </option>
                            ))}
                        </select>

                        <small>
                            Bắt buộc đối với giao dịch nhập kho.
                        </small>
                    </div>

                    <div className="movement-form-group">
                        <label>
                            Số lượng <span>*</span>
                        </label>

                        <input
                            type="number"
                            name="quantity"
                            value={form.quantity}
                            onChange={handleChange}
                            min="1"
                            step="1"
                            placeholder="Nhập số lượng"
                            required
                        />
                    </div>

                    <div className="movement-form-group full-width">
                        <label>Ghi chú</label>

                        <textarea
                            name="note"
                            value={form.note}
                            onChange={handleChange}
                            placeholder="Nhập ghi chú cho giao dịch..."
                            rows="4"
                        />
                    </div>
                </div>

                <div className="movement-form-footer">
                    <Link
                        to="/admin/stock-movements"
                        className="movement-cancel-btn"
                    >
                        Hủy
                    </Link>

                    <button
                        type="submit"
                        className="stock-movement-primary-btn"
                        disabled={
                            submitting ||
                            loadingInventories ||
                            loadingSuppliers
                        }
                    >
                        <Save size={17} />
                        {submitting ? 'Đang xử lý...' : 'Tạo giao dịch'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default StockMovementForm;
