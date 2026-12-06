
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, ChevronDown, Check } from 'lucide-react';
import toast from 'react-hot-toast';

import adminInventoryService from '../../../services/admin/adminInventoryService';
import adminWarehouseService from '../../../services/admin/adminWarehouseService';
import adminProductService from '../../../services/admin/adminProductService';

import './Inventories.css';

// CUSTOM DROPDOWN
function CustomDropdown({
    options,
    value,
    onChange,
    placeholder,
    disabled = false,
    loading = false,
}) {
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    const selectedOption = options.find(
        (option) => String(option.value) === String(value)
    );

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className="inventory-custom-dropdown" ref={dropdownRef}>
            <button
                type="button"
                className={`inventory-dropdown-trigger ${open ? 'active' : ''}`}
                onClick={() => setOpen((previous) => !previous)}
                disabled={disabled || loading}
            >
                <span className={!selectedOption ? 'placeholder' : ''}>
                    {loading
                        ? 'Đang tải...'
                        : selectedOption?.label || placeholder}
                </span>

                <ChevronDown
                    size={17}
                    className={open ? 'dropdown-arrow rotated' : 'dropdown-arrow'}
                />
            </button>

            {open && (
                <div className="inventory-dropdown-menu">
                    {options.length === 0 ? (
                        <div className="inventory-dropdown-empty">
                            Không có lựa chọn nào
                        </div>
                    ) : (
                        options.map((option) => {
                            const selected =
                                String(option.value) === String(value);

                            return (
                                <button
                                    type="button"
                                    key={option.value}
                                    className={`inventory-dropdown-option ${
                                        selected ? 'selected' : ''
                                    }`}
                                    onClick={() => {
                                        onChange(String(option.value));
                                        setOpen(false);
                                    }}
                                >
                                    <span>{option.label}</span>
                                    {selected && <Check size={16} />}
                                </button>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
}

function InventoryForm() {
    const navigate = useNavigate();

    const [warehouses, setWarehouses] = useState([]);
    const [products, setProducts] = useState([]);
    const [variants, setVariants] = useState([]);

    const [formData, setFormData] = useState({
        warehouse_id: '',
        product_id: '',
        product_variant_id: '',
    });

    const [loadingData, setLoadingData] = useState(true);
    const [loadingVariants, setLoadingVariants] = useState(false);
    const [loading, setLoading] = useState(false);

    // FETCH WAREHOUSES AND PRODUCTS
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoadingData(true);

                const [warehouseData, productData] = await Promise.all([
                    adminWarehouseService.getWarehouses(),
                    adminProductService.getProducts(),
                ]);

                setWarehouses(warehouseData);
                setProducts(productData);
            } catch (error) {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể tải dữ liệu biểu mẫu'
                );
            } finally {
                setLoadingData(false);
            }
        };

        fetchData();
    }, []);

    // FETCH PRODUCT VARIANTS
    useEffect(() => {
        if (!formData.product_id) {
            setVariants([]);
            return;
        }

        let cancelled = false;

        const fetchVariants = async () => {
            try {
                setLoadingVariants(true);
                setVariants([]);

                const data = await adminProductService.getProductVariants(
                    formData.product_id
                );

                if (!cancelled) {
                    setVariants(data);
                }
            } catch (error) {
                if (!cancelled) {
                    toast.error(
                        error.response?.data?.detail ||
                        'Không thể tải danh sách phiên bản sản phẩm'
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoadingVariants(false);
                }
            }
        };

        fetchVariants();

        return () => {
            cancelled = true;
        };
    }, [formData.product_id]);

    // HANDLE CHANGE
    const handleChange = (name, value) => {
        setFormData((previous) => {
            if (name === 'product_id') {
                return {
                    ...previous,
                    product_id: value,
                    product_variant_id: '',
                };
            }

            return {
                ...previous,
                [name]: value,
            };
        });
    };

    // HANDLE SUBMIT
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!formData.warehouse_id || !formData.product_variant_id) {
            toast.error('Vui lòng chọn kho hàng và phiên bản sản phẩm');
            return;
        }

        try {
            setLoading(true);

            const inventory = await adminInventoryService.createInventory({
                warehouse_id: Number(formData.warehouse_id),
                product_variant_id: Number(formData.product_variant_id),
            });

            toast.success('Tạo bản ghi tồn kho thành công');

            navigate(`/admin/inventories/${inventory.id}`);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể tạo bản ghi tồn kho'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="inventory-page">
            {/* PAGE HEADER */}
            <div className="inventory-page-header">
                <div>
                    <h1>Thêm tồn kho</h1>
                    <p>
                        Tạo bản ghi tồn kho cho một phiên bản sản phẩm tại kho hàng.
                    </p>
                </div>

                <Link
                    to="/admin/inventories"
                    className="inventory-back-link"
                >
                    <ArrowLeft size={17} />
                    Quay lại danh sách
                </Link>
            </div>

            {/* INVENTORY FORM */}
            <form className="inventory-form" onSubmit={handleSubmit}>
                <div className="inventory-form-section">
                    <h2>Thông tin tồn kho</h2>

                    <p>
                        Mỗi kho hàng chỉ có một bản ghi tồn kho cho mỗi phiên bản sản phẩm.
                    </p>

                    <div className="inventory-form-grid">
                        {/* WAREHOUSE */}
                        <div className="inventory-form-group">
                            <label>
                                Kho hàng <span>*</span>
                            </label>

                            <CustomDropdown
                                options={warehouses.map((warehouse) => ({
                                    value: warehouse.id,
                                    label: warehouse.name,
                                }))}
                                value={formData.warehouse_id}
                                onChange={(value) =>
                                    handleChange('warehouse_id', value)
                                }
                                placeholder="Chọn kho hàng"
                                loading={loadingData}
                                disabled={loadingData}
                            />
                        </div>

                        {/* PRODUCT */}
                        <div className="inventory-form-group">
                            <label>
                                Sản phẩm <span>*</span>
                            </label>

                            <CustomDropdown
                                options={products.map((product) => ({
                                    value: product.id,
                                    label: product.name,
                                }))}
                                value={formData.product_id}
                                onChange={(value) =>
                                    handleChange('product_id', value)
                                }
                                placeholder="Chọn sản phẩm"
                                loading={loadingData}
                                disabled={loadingData}
                            />
                        </div>

                        {/* PRODUCT VARIANT */}
                        <div className="inventory-form-group">
                            <label>
                                Phiên bản sản phẩm <span>*</span>
                            </label>

                            <CustomDropdown
                                options={variants.map((variant) => ({
                                    value: variant.id,
                                    label: `${variant.variant_name} - ${variant.sku || 'Chưa có SKU'}`,
                                }))}
                                value={formData.product_variant_id}
                                onChange={(value) =>
                                    handleChange('product_variant_id', value)
                                }
                                placeholder={
                                    !formData.product_id
                                        ? 'Vui lòng chọn sản phẩm trước'
                                        : 'Chọn phiên bản sản phẩm'
                                }
                                disabled={
                                    !formData.product_id || loadingVariants
                                }
                                loading={loadingVariants}
                            />
                        </div>
                    </div>

                    {/* INFORMATION NOTE */}
                    <div className="inventory-info-note">
                        <strong>Lưu ý:</strong> Bản ghi tồn kho mới sẽ được khởi tạo
                        với Số lượng = 0 và Số lượng đã đặt trước = 0.
                        Các giá trị này được quản lý thông qua các nghiệp vụ
                        kho hàng, không được nhập trực tiếp từ biểu mẫu này.
                    </div>
                </div>

                {/* FORM ACTIONS */}
                <div className="inventory-form-actions">
                    <Link
                        to="/admin/inventories"
                        className="inventory-cancel-btn"
                    >
                        Hủy
                    </Link>

                    <button
                        type="submit"
                        className="inventory-primary-btn"
                        disabled={loading || loadingData || loadingVariants}
                    >
                        <Save size={17} />
                        {loading ? 'Đang tạo...' : 'Tạo tồn kho'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default InventoryForm;
