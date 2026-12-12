import { MapPin, Phone, Code } from 'lucide-react';

import './CustomerFooter.css';

function CustomerFooter() {
    return (
        <footer className="customer-footer">
            <div className="footer-container">

                {/* Store Information */}
                <div className="footer-info">
                    <h3>Computer Store</h3>

                    <p>
                        Cửa hàng chuyên cung cấp máy tính, linh kiện và
                        phụ kiện công nghệ, đáp ứng nhu cầu học tập,
                        làm việc và giải trí.
                    </p>
                </div>

                {/* Contact Information */}
                <div className="footer-contact">
                    <h4>Thông tin liên hệ</h4>

                    <div className="footer-contact-item">
                        <MapPin size={17} />
                        <span>
                            Đường Nguyễn Thiện Thành, Thành phố Vĩnh Long
                        </span>
                    </div>

                    <div className="footer-contact-item">
                        <Phone size={17} />
                        <a href="tel:0917702292">
                            0917 702 292
                        </a>
                    </div>

                    <div className="footer-contact-item">
                        <Code size={18} />
                        <a
                            href="https://github.com/danghaonguyen"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            github.com/danghaonguyen
                        </a>
                    </div>
                </div>

                {/* Copyright */}
                <p className="footer-copyright">
                    © 2026 Computer Store. Bảo lưu mọi quyền.
                </p>

            </div>
        </footer>
    );
}

export default CustomerFooter;
