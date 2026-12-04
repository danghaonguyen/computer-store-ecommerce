import './Home.css';

import {
  Cpu,
  Monitor,
  MemoryStick,
  CircuitBoard,
  HardDrive,
  Zap,
} from 'lucide-react';

function Home() {
  return (
    <div>
      <section className="hero">
        <div className="hero-content">
          <p className="subtitle">WELCOME TO HAONGUYEN SHOP</p>

          <h1>Build Your Dream PC</h1>

          <p>
            Discover high-quality computer components
            and accessories for your perfect setup.
          </p>

          <button type="button">
            Shop Now
          </button>
        </div>

        <div className="hero-image">
          <img
            src="/images/hero-pc.jpg"
            alt="Gaming PC"
          />
        </div>
      </section>

      <section className="categories">
        <h2>Shop by Category</h2>
        <p>Explore our computer components</p>

        <div className="category-list">
          <div className="category-card">
            <Cpu size={40} />
            <h3>CPU</h3>
          </div>

          <div className="category-card">
            <Monitor size={40} />
            <h3>GPU</h3>
          </div>

          <div className="category-card">
            <MemoryStick size={40} />
            <h3>RAM</h3>
          </div>

          <div className="category-card">
            <CircuitBoard size={40} />
            <h3>Motherboard</h3>
          </div>

          <div className="category-card">
            <HardDrive size={40} />
            <h3>Storage</h3>
          </div>

          <div className="category-card">
            <Zap size={40} />
            <h3>Power Supply</h3>
          </div>
        </div>
      </section>

      <section className="featured-products">
        <h2>Featured Products</h2>
        <p>Discover our handpicked products</p>

        <div className="product-list">
          <div className="product-card">
            <img src="/images/products/cpu.png" alt="CPU" />
            <h3>Intel Core i7</h3>
            <p>High-performance processor</p>
            <span>8,500,000 VND</span>
          </div>

          <div className="product-card">
            <img src="/images/products/gpu.png" alt="GPU" />
            <h3>RTX 4070</h3>
            <p>Powerful gaming graphics card</p>
            <span>15,000,000 VND</span>
          </div>

          <div className="product-card">
            <img src="/images/products/ram.png" alt="RAM" />
            <h3>Corsair Vengeance 16GB</h3>
            <p>High-speed DDR5 memory</p>
            <span>2,500,000 VND</span>
          </div>

          <div className="product-card">
            <img src="/images/products/ssd.png" alt="SSD" />
            <h3>Samsung 990 PRO 1TB</h3>
            <p>High-speed NVMe SSD</p>
            <span>3,200,000 VND</span>
          </div>
        </div>
      </section>
      <section className="latest-products">
        <h2>Latest Products</h2>
        <p>Check out our newest arrivals</p>

        <div className="latest-product-list">
          <div className="product-card">
            <img src="/images/products/keyboard.png" alt="Keyboard" />
            <h3>Logitech G Pro Keyboard</h3>
            <p>Mechanical Gaming Keyboard</p>
            <span>2,800,000 VND</span>
          </div>

          <div className="product-card">
            <img src="/images/products/mouse.png" alt="Mouse" />
            <h3>Logitech G502 HERO</h3>
            <p>High-performance Gaming Mouse</p>
            <span>1,200,000 VND</span>
          </div>

          <div className="product-card">
            <img src="/images/products/monitor.png" alt="Monitor" />
            <h3>ASUS TUF Gaming 27"</h3>
            <p>144Hz Gaming Monitor</p>
            <span>5,500,000 VND</span>
          </div>

          <div className="product-card">
            <img src="/images/products/headset.png" alt="Headset" />
            <h3>HyperX Cloud II</h3>
            <p>Gaming Headset</p>
            <span>1,900,000 VND</span>
          </div>
        </div>
      </section>

      <section className="cta-banner">
        <h2>Ready to Build Your Dream PC?</h2>

        <p>
          Find everything you need to create your perfect setup.
        </p>

        <button type="button">
          Explore Products
        </button>
      </section>
    </div>
  );
}

export default Home;