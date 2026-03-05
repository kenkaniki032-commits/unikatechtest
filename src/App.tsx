/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Cpu, 
  Smartphone, 
  Headphones, 
  Keyboard, 
  Menu, 
  X, 
  Plus, 
  Minus, 
  Trash2, 
  Sparkles,
  ArrowRight,
  Github,
  Twitter,
  Instagram,
  Package,
  LayoutDashboard,
  Settings,
  Users,
  BarChart3,
  Edit,
  Save,
  CheckCircle2,
  AlertCircle,
  Lock,
  LogIn,
  MessageCircle,
  Send,
  Phone,
  Tag,
  LogOut,
  Eye,
  Cloud,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Printer,
  Tablet,
  Laptop,
  Watch,
  Tv,
  Mouse,
  Camera
} from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';
import { cn } from './lib/utils';
import { PRODUCTS, type Product, type Order } from './constants';

// --- Components ---

const QuickView = ({ 
  product, 
  isOpen, 
  onClose, 
  onAddToCart 
}: { 
  product: Product | null, 
  isOpen: boolean, 
  onClose: () => void,
  onAddToCart: (p: Product) => void
}) => (
  <AnimatePresence>
    {isOpen && product && (
      <>
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-4xl max-h-[90vh] bg-brand-card border border-brand-border rounded-3xl z-[110] overflow-hidden flex flex-col md:flex-row shadow-2xl"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black rounded-full z-20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="md:w-1/2 h-64 md:h-auto overflow-hidden bg-white/5">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="md:w-1/2 p-8 md:p-12 overflow-y-auto">
            <span className="text-xs font-bold text-brand-accent uppercase tracking-widest mb-2 block">
              {product.category}
            </span>
            <h2 className="text-3xl font-bold mb-4">{product.name}</h2>
            <div className="text-2xl font-mono text-white/80 mb-6">৳{product.price}</div>
            <p className="text-white/60 mb-8 leading-relaxed">{product.description}</p>
            
            <div className="space-y-6 mb-8">
              <h4 className="text-sm font-bold uppercase tracking-wider text-white/30">Specifications</h4>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div key={key} className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <div className="text-[10px] uppercase text-white/30 font-bold mb-1">{key}</div>
                    <div className="text-sm font-mono">{value}</div>
                  </div>
                ))}
              </div>
            </div>

            <button 
              onClick={() => {
                onAddToCart(product);
                onClose();
              }}
              className="w-full py-4 rounded-xl bg-brand-accent text-black font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-5 h-5" />
              Add to Cart
            </button>
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

const ProductDetailView = ({ 
  product, 
  onBack, 
  onAddToCart,
  products
}: { 
  product: Product, 
  onBack: () => void,
  onAddToCart: (p: Product) => void,
  products: Product[]
}) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="min-h-screen bg-brand-bg pt-24 pb-12"
  >
    <div className="max-w-7xl mx-auto px-4">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-white/40 hover:text-brand-accent transition-colors mb-12 group"
      >
        <ArrowRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" />
        Back to Shop
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div className="space-y-8">
          <div className="aspect-square rounded-3xl overflow-hidden border border-brand-border bg-white/5">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="aspect-square rounded-2xl overflow-hidden border border-brand-border bg-white/5 opacity-50 hover:opacity-100 transition-opacity cursor-pointer">
                <img src={`${product.image}?sig=${i}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-brand-accent text-[10px] font-bold uppercase tracking-widest">
              {product.category}
            </span>
            {(product as any).isSeasonal && (
              <span className="px-3 py-1 rounded-full bg-brand-accent text-black text-[10px] font-bold uppercase tracking-widest">
                Spring Special
              </span>
            )}
          </div>
          
          <h1 className="text-5xl font-bold tracking-tight mb-4">{product.name}</h1>
          <div className="text-3xl font-mono text-white/80 mb-8">৳{product.price}</div>
          
          <div className="prose prose-invert prose-lg max-w-none mb-12">
            <p className="text-white/60 leading-relaxed">
              {product.description}
              <br /><br />
              Experience the pinnacle of engineering with the {product.name}. Designed for those who refuse to compromise on quality, this device brings together cutting-edge technology and elegant aesthetics in a way that only Unika can.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
            {Object.entries(product.specs).map(([key, value]) => (
              <div key={key} className="p-6 rounded-2xl bg-brand-card border border-brand-border">
                <div className="text-xs uppercase text-white/30 font-bold mb-2 tracking-widest">{key}</div>
                <div className="text-xl font-mono">{value}</div>
              </div>
            ))}
          </div>

          <div className="mt-auto flex gap-4">
            <button 
              onClick={() => onAddToCart(product)}
              className="flex-1 py-5 rounded-2xl bg-brand-accent text-black font-bold text-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-3"
            >
              <ShoppingBag className="w-6 h-6" />
              Add to Cart
            </button>
            <button className="p-5 rounded-2xl glass hover:bg-white/10 transition-colors">
              <Sparkles className="w-6 h-6 text-brand-accent" />
            </button>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <div className="mt-32">
        <h3 className="text-2xl font-bold mb-12">You might also like</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.filter(p => p.id !== product.id).slice(0, 4).map(p => (
            <div key={p.id} className="group cursor-pointer" onClick={() => window.scrollTo(0, 0)}>
               <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-brand-border mb-4">
                  <img src={p.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
               </div>
               <h4 className="font-bold mb-1">{p.name}</h4>
               <div className="text-sm font-mono text-white/40">৳{p.price}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </motion.div>
);

const SupportView = () => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    className="min-h-screen pt-32 pb-24"
  >
    <div className="max-w-4xl mx-auto px-4">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold mb-4 tracking-tight">How can we help?</h1>
        <p className="text-white/50 text-lg">Find answers to common questions or reach out to our team.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        {[
          { title: 'Shipping & Delivery', icon: ShoppingBag, desc: 'Track your order or learn about our delivery partners.' },
          { title: 'Returns & Refunds', icon: Trash2, desc: 'Easy 30-day returns on all Unika products.' },
          { title: 'Technical Support', icon: Cpu, desc: 'Get help with your device setup and troubleshooting.' },
          { title: 'Warranty Info', icon: Sparkles, desc: 'Learn about our 2-year premium warranty coverage.' }
        ].map((item, i) => (
          <div key={i} className="p-8 rounded-3xl bg-brand-card border border-brand-border hover:border-brand-accent/30 transition-all cursor-pointer group">
            <item.icon className="w-8 h-8 text-brand-accent mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold mb-2">{item.title}</h3>
            <p className="text-white/40 text-sm">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        <div className="p-8 rounded-3xl bg-brand-card border border-brand-border flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-brand-accent/10 flex items-center justify-center mb-4">
            <MessageCircle className="w-6 h-6 text-brand-accent" />
          </div>
          <h3 className="font-bold mb-2">Email Us</h3>
          <a href="mailto:unikatechofficial@gmail.com" className="text-white/60 hover:text-brand-accent transition-colors text-sm">unikatechofficial@gmail.com</a>
        </div>
        <div className="p-8 rounded-3xl bg-brand-card border border-brand-border flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-brand-accent/10 flex items-center justify-center mb-4">
            <Phone className="w-6 h-6 text-brand-accent" />
          </div>
          <h3 className="font-bold mb-2">Call Us</h3>
          <a href="tel:01724069743" className="text-white/60 hover:text-brand-accent transition-colors text-sm">01724069743</a>
        </div>
        <div className="p-8 rounded-3xl bg-brand-card border border-brand-border flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-brand-accent/10 flex items-center justify-center mb-4">
            <MessageCircle className="w-6 h-6 text-brand-accent" />
          </div>
          <h3 className="font-bold mb-2">WhatsApp</h3>
          <a href="https://wa.me/01724069743" target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-brand-accent transition-colors text-sm">01724069743</a>
        </div>
      </div>

      <div className="glass rounded-3xl p-12 border-brand-accent/10">
        <h2 className="text-2xl font-bold mb-8">Send us a message</h2>
        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-white/30">Name</label>
              <input type="text" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors" placeholder="John Doe" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-white/30">Email</label>
              <input type="email" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors" placeholder="john@example.com" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-white/30">Message</label>
            <textarea className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 h-32 focus:outline-none focus:border-brand-accent/50 transition-colors" placeholder="How can we help you?"></textarea>
          </div>
          <button className="w-full py-4 rounded-xl bg-brand-accent text-black font-bold hover:opacity-90 transition-opacity">
            Send Message
          </button>
        </form>
      </div>
    </div>
  </motion.div>
);

const CategoriesView = ({ 
  onSelectCategory, 
  categories, 
  products 
}: { 
  onSelectCategory: (cat: string) => void,
  categories: string[],
  products: Product[]
}) => {
  const displayCategories = categories.filter(c => c !== 'All');
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen pt-32 pb-24"
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-16">
          <h1 className="text-5xl font-bold mb-4 tracking-tight">Categories</h1>
          <p className="text-white/50 text-lg">Browse our collection by product type.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {displayCategories.map((catName) => {
            const count = products.filter(p => p.category === catName).length;
            const iconMap: Record<string, any> = {
              'Phones': Smartphone,
              'Tablet': Tablet,
              'Laptop': Laptop,
              'Smart Watch': Watch,
              'Gadget': Cpu,
              'Accessories': Keyboard,
              'Sounds': Headphones,
              'Smart TV': Tv,
              'Keyboards': Keyboard,
              'Mouse': Mouse,
              'Camera': Camera,
              'Default': Tag
            };
            const imageMap: Record<string, string> = {
              'Phones': 'https://static.vecteezy.com/system/resources/thumbnails/007/167/135/small/smartphone-icon-logo-template-free-vector.jpg',
              'Tablet': 'https://img.freepik.com/free-vector/tablet-stylus-pencil-cartoon-vector-illustration_138676-2207.jpg?semt=ais_hybrid&w=740&q=80',
              'Laptop': 'https://static.vecteezy.com/system/resources/thumbnails/000/601/304/small/5.jpg',
              'Smart Watch': 'https://i.pinimg.com/474x/3b/e4/e2/3be4e28da95ccdaa0c892904ba4a15fa.jpg',
              'Gadget': 'https://static.vecteezy.com/system/resources/thumbnails/002/216/690/small/gadget-minimal-thin-line-icons-set-vector.jpg',
              'Accessories': 'https://img.freepik.com/premium-vector/charger-icon-logo-vector-deign-template_827767-2795.jpg',
              'Sounds': 'https://www.shutterstock.com/image-vector/black-icon-two-pc-speakers-600nw-2466319987.jpg',
              'Smart TV': 'https://media.istockphoto.com/id/2258248501/vector/tv-with-safe-box-icon-on-circle-button-with-long-shadow.jpg?b=1&s=170x170&k=20&c=IXWeEncGIdht6Ba0_KHzjsCVwWSFz-u_U4m59Hpg5d4=',
              'Keyboards': 'https://static.vecteezy.com/system/resources/previews/019/088/713/non_2x/keyboard-icon-for-your-website-mobile-presentation-and-logo-design-free-vector.jpg',
              'Mouse': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT-0ndaZMT-QJ2vSuwfTMmyRq_z18sinwpUtg&s',
              'Camera': 'https://static.vecteezy.com/system/resources/previews/006/998/434/non_2x/photo-camera-icons-photo-camera-icon-design-illustration-photo-camera-simple-sign-photo-camera-logo-vector.jpg'
            };
            const Icon = iconMap[catName] || iconMap['Default'];
            const img = imageMap[catName] || `https://picsum.photos/seed/cat-${catName.toLowerCase()}/800/600`;

            return (
              <div 
                key={catName}
                onClick={() => onSelectCategory(catName)}
                className="group relative aspect-[3/4] rounded-3xl overflow-hidden border border-brand-border cursor-pointer"
              >
                <img src={img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-40" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                <div className="absolute bottom-8 left-8">
                  <Icon className="w-8 h-8 text-brand-accent mb-4" />
                  <h3 className="text-2xl font-bold mb-1">{catName}</h3>
                  <p className="text-white/40 text-sm font-mono">{count} Products</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

const OrdersView = ({ orders }: { orders: Order[] }) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredOrders = orders.filter(order => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return false; // Don't show anything by default
    return (
      order.id.toLowerCase() === query ||
      order.email.toLowerCase() === query ||
      String(order.phone || '').trim() === query
    );
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen pt-32 pb-24"
    >
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <h1 className="text-5xl font-bold mb-4 tracking-tight">Track Your Order</h1>
            <p className="text-white/50 text-lg">Enter your Order ID, Email, or Phone number to see your order status.</p>
          </div>
          
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, Email or Phone..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-brand-accent/50 transition-all text-sm"
            />
          </div>
        </div>

        <div className="space-y-8">
          {!searchQuery.trim() ? (
            <div className="text-center py-24 bg-brand-card border border-brand-border rounded-3xl">
              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-6">
                <Package className="w-8 h-8 text-white/20" />
              </div>
              <h3 className="text-xl font-bold mb-2">Track Your Order</h3>
              <p className="text-white/40 max-w-sm mx-auto">Enter your details in the search box above to see the current state of your order.</p>
            </div>
          ) : filteredOrders.length > 0 ? (
            filteredOrders.map((order) => (
              <div key={order.id} className="bg-brand-card border border-brand-border rounded-3xl overflow-hidden">
                <div className="p-6 md:p-8 border-b border-brand-border bg-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-brand-accent/10 flex items-center justify-center">
                      <Package className="w-6 h-6 text-brand-accent" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-white/30">Order ID</div>
                      <div className="font-mono font-bold text-lg">{order.id}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-8">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-white/30">Date</div>
                      <div className="font-medium">{order.date}</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-white/30">Total</div>
                      <div className="font-mono font-bold text-brand-accent">৳{order.total}</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-white/30">Payment</div>
                      <div className="font-medium">{order.paymentMethod || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-white/30">Product State</div>
                      <div className={cn(
                        "text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider",
                        order.status === 'Delivered' ? "bg-green-500/20 text-green-500" : 
                        order.status === 'Cancelled' ? "bg-red-500/20 text-red-500" : "bg-brand-accent/20 text-brand-accent"
                      )}>
                        {order.status}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-widest text-white/30 mb-6">Items</h4>
                    <div className="space-y-4">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-lg bg-white/5 border border-white/10 overflow-hidden flex-shrink-0">
                                {item.image ? (
                                  <img src={item.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-white/20">
                                    {item.qty}x
                                  </div>
                                )}
                              </div>
                              <div className="flex flex-col">
                                <span className="font-medium">{item.name}</span>
                                <span className="text-xs text-white/40">{item.qty}x @ ৳{item.price}</span>
                              </div>
                            </div>
                          <span className="font-mono text-white/60">৳{item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-widest text-white/30 mb-6">Order Summary</h4>
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-white/40">Payment Method</span>
                        <span className="text-sm font-bold text-brand-accent">{order.paymentMethod}</span>
                      </div>
                      {order.transactionId && (
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-white/40">Transaction ID</span>
                          <span className="text-sm font-mono font-bold">{order.transactionId}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center pt-4 border-t border-white/10">
                        <span className="text-lg font-bold">Total Amount</span>
                        <span className="text-lg font-mono font-bold text-brand-accent">৳{order.total}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-24 bg-brand-card border border-brand-border rounded-3xl">
              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-6">
                <Search className="w-8 h-8 text-white/20" />
              </div>
              <h3 className="text-xl font-bold mb-2">No orders found</h3>
              <p className="text-white/40">We couldn't find any orders matching "{searchQuery}"</p>
              <button 
                onClick={() => setSearchQuery('')}
                className="mt-6 text-brand-accent font-bold text-sm hover:underline"
              >
                Clear search
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const PERMANENT_CATEGORIES = ['Phones', 'Tablet', 'Laptop', 'Smart Watch', 'Gadget', 'Accessories', 'Sounds', 'Smart TV', 'Keyboards', 'Mouse', 'Camera'];

const AdminView = ({ 
  products, 
  onAddProduct, 
  onDeleteProduct, 
  onUpdateProduct,
  categories,
  onAddCategory,
  onDeleteCategory,
  onUpdateCategory,
  bannerConfig,
  onUpdateBanner,
  onLogout,
  orders,
  onUpdateOrderStatus,
  googleSheetUrl,
  onUpdateGoogleSheetUrl,
  onSyncChats,
  isBackgroundSyncing,
  seasons,
  onAddSeason,
  onDeleteSeason,
  onUpdateSeason
}: { 
  products: Product[], 
  onAddProduct: (p: Product) => void,
  onDeleteProduct: (id: string) => void,
  onUpdateProduct: (p: Product) => void,
  categories: string[],
  onAddCategory: (cat: string) => void,
  onDeleteCategory: (cat: string) => void,
  onUpdateCategory: (oldCat: string, newCat: string) => void,
  seasons: string[],
  onAddSeason: (s: string) => void,
  onDeleteSeason: (s: string) => void,
  onUpdateSeason: (oldS: string, newS: string) => void,
  bannerConfig: { text: string, discount: string },
  onUpdateBanner: (config: { text: string, discount: string }) => void,
  onLogout: () => void,
  orders: Order[],
  onUpdateOrderStatus: (id: string, status: Order['status']) => void,
  googleSheetUrl: string,
  onUpdateGoogleSheetUrl: (url: string) => void,
  onSyncChats?: () => void,
  isBackgroundSyncing: boolean
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'chat' | 'categories' | 'settings'>('dashboard');
  const [isAdding, setIsAdding] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewOrder, setQuickViewOrder] = useState<Order | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState<{ old: string, new: string } | null>(null);
  const [isAddingSeason, setIsAddingSeason] = useState(false);
  const [newSeasonName, setNewSeasonName] = useState('');
  const [editingSeason, setEditingSeason] = useState<{ old: string, new: string } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const [tempBanner, setTempBanner] = useState(bannerConfig);
  const [tempSheetUrl, setTempSheetUrl] = useState(googleSheetUrl);

  const handleSync = async () => {
    if (!googleSheetUrl) {
      alert("Please set a Google Apps Script URL in Settings first.");
      setActiveTab('settings');
      return;
    }

    setIsSyncing(true);
    try {
      // Fetch active chats from our backend
      let chats = [];
      try {
        const chatsRes = await fetch('/api/chats');
        if (chatsRes.ok) {
          chats = await chatsRes.json();
        }
      } catch (e) {
        console.warn("Could not fetch chats for sync:", e);
      }

      // We use standard fetch with CORS. 
      // Apps Script requires 'Anyone' access to work with CORS.
      const response = await fetch(googleSheetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8', // Using text/plain to avoid preflight issues in some environments
        },
        body: JSON.stringify({
          products,
          categories,
          orders,
          chats,
          banner: bannerConfig,
          timestamp: new Date().toISOString()
        })
      });
      
      // Note: Apps Script might return a 302 redirect which fetch follows, 
      // but if CORS is not perfectly set up on the redirect destination, 
      // it might still show as a 'failed' request in the browser console 
      // even if the data reached the script.
      
      alert("Sync request sent! Please check your Google Sheet in a few moments.");
    } catch (error) {
      console.error("Sync error:", error);
      alert("Failed to sync data. Please ensure your Google Apps Script is deployed as a Web App with 'Anyone' access.");
    } finally {
      setIsSyncing(false);
    }
  };

  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    category: categories.find(c => c !== 'All') || 'Phones',
    image: 'https://picsum.photos/seed/new/800/600',
    specs: {},
    season: 'None',
    ram: '',
    rom: ''
  });

  const totalRevenue = orders.reduce((sum, order) => {
    if (order.total === undefined || order.total === null) return sum;
    const amount = typeof order.total === 'string' 
      ? parseFloat(order.total.replace(/,/g, '')) 
      : Number(order.total);
    return sum + (isNaN(amount) ? 0 : amount);
  }, 0);

  const stats = [
    { label: 'Total Revenue', value: `৳${totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`, icon: BarChart3, color: 'text-emerald-500' },
    { label: 'Total Orders', value: orders.length.toString(), icon: ShoppingBag, color: 'text-brand-accent' },
    { label: 'Active Users', value: new Set(orders.map(o => o.email)).size.toString(), icon: Users, color: 'text-blue-500' },
    { label: 'Inventory Items', value: products.length.toString(), icon: Package, color: 'text-orange-500' }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen pt-32 pb-24 bg-brand-bg"
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <div className="w-full md:w-64 space-y-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'products', label: 'Products', icon: Package },
              { id: 'categories', label: 'Categories', icon: Tag },
              { id: 'orders', label: 'Orders', icon: ShoppingBag },
              { id: 'chat', label: 'Live Chat', icon: MessageCircle },
              { id: 'settings', label: 'Settings', icon: Settings }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all",
                  activeTab === tab.id 
                    ? "bg-brand-accent text-black" 
                    : "text-white/40 hover:bg-white/5 hover:text-white"
                )}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
            
            <div className="pt-4 mt-4 border-t border-white/5">
              <button
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-400 hover:bg-red-500/10 transition-all"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold tracking-tight mb-2">
                  {activeTab === 'dashboard' && 'Admin Dashboard'}
                  {activeTab === 'products' && 'Manage Products'}
                  {activeTab === 'categories' && 'Manage Categories'}
                  {activeTab === 'orders' && 'Manage Orders'}
                  {activeTab === 'chat' && 'Live Chat Support'}
                  {activeTab === 'settings' && 'Store Settings'}
                </h1>
                <p className="text-white/40">
                  {activeTab === 'dashboard' && "Manage your store's performance and data."}
                  {activeTab === 'products' && "Add, edit, or remove products from your inventory."}
                  {activeTab === 'categories' && "Organize your products with custom categories."}
                  {activeTab === 'orders' && "Track and process customer orders."}
                  {activeTab === 'chat' && "Provide real-time support to your customers."}
                  {activeTab === 'settings' && "Configure your shop's global settings."}
                </p>
              </div>
              <div className="flex items-center gap-4">
                {isBackgroundSyncing && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-[10px] font-bold uppercase tracking-widest text-brand-accent animate-pulse">
                    <Cloud className="w-3 h-3" />
                    Auto Syncing...
                  </div>
                )}
                <button 
                  onClick={handleSync}
                  disabled={isSyncing}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-sm font-bold hover:bg-white/10 transition-all disabled:opacity-50"
                >
                  <RefreshCw className={cn("w-4 h-4", isSyncing && "animate-spin")} />
                  {isSyncing ? 'Syncing...' : 'Sync Now'}
                </button>
              </div>
            </div>

            {activeTab === 'dashboard' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {stats.map((stat, i) => (
                    <div key={i} className="p-6 rounded-3xl bg-brand-card border border-brand-border">
                      <stat.icon className={cn("w-8 h-8 mb-4", stat.color)} />
                      <div className="text-xs font-bold uppercase tracking-widest text-white/30 mb-1">{stat.label}</div>
                      <div className="text-2xl font-bold font-mono">{stat.value}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="p-8 rounded-3xl bg-brand-card border border-brand-border">
                    <h3 className="text-xl font-bold mb-6">Recent Activity</h3>
                    <div className="space-y-6">
                      {orders.length === 0 ? (
                        <div className="text-white/30 text-sm">No recent activity.</div>
                      ) : (
                        orders.slice(0, 4).map((order, i) => (
                          <div key={i} className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold">
                              {order.customer[0]}
                            </div>
                            <div>
                              <div className="text-sm font-medium">
                                <span className="font-bold">{order.customer}</span> placed an order
                              </div>
                              <div className="text-xs text-white/30">{order.date}</div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                  <div className="p-8 rounded-3xl bg-brand-card border border-brand-border">
                    <h3 className="text-xl font-bold mb-6">Inventory Status</h3>
                    <div className="space-y-6">
                      {products.slice(0, 4).map((p, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <img src={p.image} className="w-10 h-10 rounded-lg object-cover" referrerPolicy="no-referrer" />
                            <div>
                              <div className="text-sm font-bold">{p.name}</div>
                              <div className="text-xs text-white/30">{p.category}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-mono font-bold">42 in stock</div>
                            <div className="w-24 h-1.5 bg-white/5 rounded-full mt-1 overflow-hidden">
                              <div className="h-full bg-brand-accent w-[70%]" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'products' && (
              <div className="space-y-6">
                <div className="flex justify-end items-center">
                  <button 
                    onClick={() => setIsAdding(true)}
                    className="px-6 py-3 rounded-xl bg-brand-accent text-black font-bold text-sm flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Product
                  </button>
                </div>

                <div className="bg-brand-card border border-brand-border rounded-3xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-white/5 border-b border-brand-border">
                        <th className="p-6 text-xs font-bold uppercase tracking-widest text-white/30">Product</th>
                        <th className="p-6 text-xs font-bold uppercase tracking-widest text-white/30">Category</th>
                        <th className="p-6 text-xs font-bold uppercase tracking-widest text-white/30">Price</th>
                        <th className="p-6 text-xs font-bold uppercase tracking-widest text-white/30">Stock</th>
                        <th className="p-6 text-xs font-bold uppercase tracking-widest text-white/30">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-6">
                            <div className="flex items-center gap-4">
                              <img src={p.image} className="w-12 h-12 rounded-xl object-cover" referrerPolicy="no-referrer" />
                              <div className="font-bold">{p.name}</div>
                            </div>
                          </td>
                          <td className="p-6 text-sm text-white/60">{p.category}</td>
                          <td className="p-6 font-mono font-bold">৳{p.price}</td>
                          <td className="p-6">
                            <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-500 text-[10px] font-bold uppercase">In Stock</span>
                          </td>
                          <td className="p-6">
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => setQuickViewProduct(p)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                              >
                                <Eye className="w-4 h-4 text-white/40" />
                              </button>
                              <button 
                                onClick={() => setEditingProduct(p)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                              >
                                <Edit className="w-4 h-4 text-white/40" />
                              </button>
                              <button 
                                onClick={() => onDeleteProduct(p.id)}
                                className="p-2 hover:bg-red-500/20 rounded-lg transition-colors group"
                              >
                                <Trash2 className="w-4 h-4 text-white/40 group-hover:text-red-500" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'categories' && (
              <div className="space-y-12">
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-bold">Product Categories</h2>
                    <button 
                      onClick={() => setIsAddingCategory(true)}
                      className="px-6 py-3 rounded-xl bg-brand-accent text-black font-bold text-sm flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Category
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categories.map((cat) => (
                      <div key={cat} className="p-6 rounded-3xl bg-brand-card border border-brand-border flex items-center justify-between group">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-brand-accent/10 flex items-center justify-center">
                            <Tag className="w-5 h-5 text-brand-accent" />
                          </div>
                          <span className="font-bold">{cat}</span>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {cat !== 'All' && !PERMANENT_CATEGORIES.includes(cat) && (
                            <>
                              <button 
                                onClick={() => setEditingCategory({ old: cat, new: cat })}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                              >
                                <Edit className="w-4 h-4 text-white/40" />
                              </button>
                              <button 
                                onClick={() => onDeleteCategory(cat)}
                                className="p-2 hover:bg-red-500/20 rounded-lg transition-colors group/del"
                              >
                                <Trash2 className="w-4 h-4 text-white/40 group-hover/del:text-red-500" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6 pt-12 border-t border-white/5">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-3xl font-bold">Season Categories</h2>
                      <p className="text-white/40 text-sm">Manage seasons for products (e.g. Spring, Summer).</p>
                    </div>
                    <button 
                      onClick={() => setIsAddingSeason(true)}
                      className="px-6 py-3 rounded-xl bg-blue-500 text-white font-bold text-sm flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Season
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {seasons.map((s) => (
                      <div key={s} className="p-6 rounded-3xl bg-brand-card border border-brand-border flex items-center justify-between group">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-blue-400" />
                          </div>
                          <span className="font-bold">{s}</span>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => setEditingSeason({ old: s, new: s })}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4 text-white/40" />
                          </button>
                          <button 
                            onClick={() => onDeleteSeason(s)}
                            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors group/del"
                          >
                            <Trash2 className="w-4 h-4 text-white/40 group-hover/del:text-red-500" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div className="bg-brand-card border border-brand-border rounded-3xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-white/5 border-b border-brand-border">
                        <th className="p-6 text-xs font-bold uppercase tracking-widest text-white/30">Order ID</th>
                        <th className="p-6 text-xs font-bold uppercase tracking-widest text-white/30">Customer</th>
                        <th className="p-6 text-xs font-bold uppercase tracking-widest text-white/30">Date</th>
                        <th className="p-6 text-xs font-bold uppercase tracking-widest text-white/30">Total</th>
                        <th className="p-6 text-xs font-bold uppercase tracking-widest text-white/30">Status</th>
                      </tr>
                    </thead>
                      <tbody className="divide-y divide-brand-border">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-6 font-mono font-bold">{order.id}</td>
                          <td className="p-6 font-medium">{order.customer}</td>
                          <td className="p-6 text-sm text-white/60">{order.date}</td>
                          <td className="p-6 font-mono font-bold text-brand-accent">৳{order.total}</td>
                          <td className="p-6">
                            <div className="flex items-center gap-3">
                              <button 
                                onClick={() => setQuickViewOrder(order)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                              >
                                <Eye className="w-4 h-4 text-white/40" />
                              </button>
                              <select 
                                value={order.status}
                                onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as Order['status'])}
                                className={cn(
                                  "bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs font-bold uppercase focus:outline-none focus:border-brand-accent/50",
                                  order.status === 'Delivered' ? "text-green-500" : 
                                  order.status === 'Cancelled' ? "text-red-500" : "text-brand-accent"
                                )}
                              >
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'chat' && (
              <div className="space-y-6">
                <AdminChatView onChatUpdate={onSyncChats} />
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="p-8 rounded-3xl bg-brand-card border border-brand-border space-y-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-bold flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-brand-accent" />
                        Announcement Banner
                      </h3>
                      <p className="text-white/40 text-sm">Customize the promotional text displayed at the top of the website.</p>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-white/30">Banner Text</label>
                          <input 
                            type="text"
                            value={tempBanner.text}
                            onChange={(e) => setTempBanner({ ...tempBanner, text: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                            placeholder="e.g. 🌱 Spring Refresh Sale"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-white/30">Discount Info</label>
                          <input 
                            type="text"
                            value={tempBanner.discount}
                            onChange={(e) => setTempBanner({ ...tempBanner, discount: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                            placeholder="e.g. Up to 20% off on outdoor tech"
                          />
                        </div>
                        <button 
                          onClick={() => onUpdateBanner(tempBanner)}
                          className="px-8 py-3 rounded-xl bg-brand-accent text-black font-bold text-sm hover:opacity-90 transition-opacity"
                        >
                          Save Banner Settings
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-8 rounded-3xl bg-brand-card border border-brand-border space-y-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-bold flex items-center gap-2">
                        <Cloud className="w-5 h-5 text-blue-400" />
                        Cloud Storage (Google Sheets)
                      </h3>
                      <p className="text-white/40 text-sm">Sync your products, categories, and orders to a Google Sheet using Apps Script.</p>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-white/30">Apps Script Web App URL</label>
                          <input 
                            type="text"
                            value={tempSheetUrl}
                            onChange={(e) => setTempSheetUrl(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                            placeholder="https://script.google.com/macros/s/.../exec"
                          />
                        </div>
                        <div className="flex gap-3">
                          <button 
                            onClick={() => onUpdateGoogleSheetUrl(tempSheetUrl)}
                            className="flex-1 px-6 py-3 rounded-xl bg-white/5 border border-white/10 font-bold text-sm hover:bg-white/10 transition-colors"
                          >
                            Save URL
                          </button>
                          <button 
                            onClick={handleSync}
                            disabled={isSyncing}
                            className="flex-1 px-6 py-3 rounded-xl bg-blue-500 text-white font-bold text-sm hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {isSyncing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Cloud className="w-4 h-4" />}
                            {isSyncing ? 'Syncing...' : 'Sync Now'}
                          </button>
                        </div>
                        <div className="pt-4 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                          <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mb-2">Setup Instructions</p>
                          <ol className="text-xs text-white/60 space-y-2 list-decimal ml-4">
                            <li>Create a new Google Sheet.</li>
                            <li>Go to Extensions &gt; Apps Script.</li>
                            <li>Paste the provided script (see documentation).</li>
                            <li>Click Deploy &gt; New Deployment &gt; Web App.</li>
                            <li>Set access to "Anyone".</li>
                            <li>Copy the Web App URL and paste it above.</li>
                          </ol>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Product Modal */}
      <AnimatePresence>
        {isAdding && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-2xl bg-brand-card border border-brand-border rounded-3xl z-[110] p-8 md:p-12 overflow-y-auto max-h-[90vh]"
            >
              <h2 className="text-3xl font-bold mb-8">Add New Product</h2>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/30">Product Name</label>
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                      placeholder="e.g. Unika Pro Max"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/30">Category</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({...newProduct, category: e.target.value as any})}
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/30">Price ($)</label>
                    <input 
                      type="number" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                      placeholder="999.99"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({...newProduct, price: parseFloat(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/30">Photo Season</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                      value={newProduct.season}
                      onChange={(e) => setNewProduct({...newProduct, season: e.target.value as any})}
                    >
                      {seasons.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {(newProduct.category === 'Phones' || newProduct.category === 'Tablet' || newProduct.category === 'Laptop' || newProduct.category === 'Smartphones' || newProduct.category === 'Laptops') && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-2xl bg-white/5 border border-white/10">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-white/30">RAM Variant</label>
                      <input 
                        type="text" 
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                        placeholder="e.g. 8GB, 12GB, 16GB"
                        value={newProduct.ram}
                        onChange={(e) => setNewProduct({...newProduct, ram: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-white/30">ROM Variant (Storage)</label>
                      <input 
                        type="text" 
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                        placeholder="e.g. 128GB, 256GB, 512GB"
                        value={newProduct.rom}
                        onChange={(e) => setNewProduct({...newProduct, rom: e.target.value})}
                      />
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/30">Product Image URL</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                      placeholder="https://example.com/image.jpg"
                      value={newProduct.image}
                      onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                    />
                    <label className="cursor-pointer px-4 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase">Upload</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setNewProduct({...newProduct, image: reader.result as string});
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/30">Description</label>
                  <textarea 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 h-32 focus:outline-none focus:border-brand-accent/50 transition-colors"
                    placeholder="Describe the product..."
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    onClick={() => setIsAdding(false)}
                    className="flex-1 py-4 rounded-xl glass font-bold hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      const productToAdd = { ...newProduct } as Product;
                      productToAdd.id = `UK-${Math.floor(Math.random() * 10000)}`;
                      productToAdd.specs = { ...productToAdd.specs, 'Status': 'New Arrival' };
                      
                      if (productToAdd.ram) productToAdd.specs['RAM'] = productToAdd.ram;
                      if (productToAdd.rom) productToAdd.specs['Storage'] = productToAdd.rom;

                      onAddProduct(productToAdd);
                      setNewProduct({
                        name: '',
                        description: '',
                        price: 0,
                        category: categories.find(c => c !== 'All') || 'Phones',
                        image: 'https://picsum.photos/seed/new/800/600',
                        specs: {},
                        season: 'None',
                        ram: '',
                        rom: ''
                      });
                      setIsAdding(false);
                    }}
                    className="flex-1 py-4 rounded-xl bg-brand-accent text-black font-bold hover:opacity-90 transition-opacity"
                  >
                    Save Product
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Edit Product Modal */}
      <AnimatePresence>
        {editingProduct && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingProduct(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-2xl bg-brand-card border border-brand-border rounded-3xl z-[110] p-8 md:p-12 overflow-y-auto max-h-[90vh]"
            >
              <h2 className="text-3xl font-bold mb-8">Edit Product</h2>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/30">Product Name</label>
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                      value={editingProduct.name}
                      onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/30">Category</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                      value={editingProduct.category}
                      onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})}
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/30">Price ($)</label>
                    <input 
                      type="number" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                      value={editingProduct.price}
                      onChange={(e) => setEditingProduct({...editingProduct, price: parseFloat(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/30">Photo Season</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                      value={editingProduct.season || 'None'}
                      onChange={(e) => setEditingProduct({...editingProduct, season: e.target.value as any})}
                    >
                      {seasons.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {(editingProduct.category === 'Phones' || editingProduct.category === 'Tablet' || editingProduct.category === 'Laptop' || editingProduct.category === 'Smartphones' || editingProduct.category === 'Laptops') && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-2xl bg-white/5 border border-white/10">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-white/30">RAM Variant</label>
                      <input 
                        type="text" 
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                        placeholder="e.g. 8GB, 12GB, 16GB"
                        value={editingProduct.ram || ''}
                        onChange={(e) => setEditingProduct({...editingProduct, ram: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-white/30">ROM Variant (Storage)</label>
                      <input 
                        type="text" 
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                        placeholder="e.g. 128GB, 256GB, 512GB"
                        value={editingProduct.rom || ''}
                        onChange={(e) => setEditingProduct({...editingProduct, rom: e.target.value})}
                      />
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/30">Product Image URL</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                      value={editingProduct.image}
                      onChange={(e) => setEditingProduct({...editingProduct, image: e.target.value})}
                    />
                    <label className="cursor-pointer px-4 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase">Upload</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setEditingProduct({...editingProduct, image: reader.result as string});
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/30">Description</label>
                  <textarea 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 h-32 focus:outline-none focus:border-brand-accent/50 transition-colors"
                    value={editingProduct.description}
                    onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    onClick={() => setEditingProduct(null)}
                    className="flex-1 py-4 rounded-xl glass font-bold hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      const productToUpdate = { ...editingProduct };
                      if (productToUpdate.ram) productToUpdate.specs['RAM'] = productToUpdate.ram;
                      if (productToUpdate.rom) productToUpdate.specs['Storage'] = productToUpdate.rom;
                      
                      onUpdateProduct(productToUpdate);
                      setEditingProduct(null);
                    }}
                    className="flex-1 py-4 rounded-xl bg-brand-accent text-black font-bold hover:opacity-90 transition-opacity"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Quick View Product Modal */}
      <AnimatePresence>
        {quickViewProduct && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickViewProduct(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-4xl max-h-[90vh] bg-brand-card border border-brand-border rounded-3xl z-[110] overflow-hidden flex flex-col md:flex-row shadow-2xl"
            >
              <button 
                onClick={() => setQuickViewProduct(null)}
                className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black rounded-full z-20 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="md:w-1/2 h-64 md:h-auto overflow-hidden bg-white/5">
                <img src={quickViewProduct.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="md:w-1/2 p-8 md:p-12 overflow-y-auto">
                <span className="text-xs font-bold text-brand-accent uppercase tracking-widest mb-2 block">{quickViewProduct.category}</span>
                <h2 className="text-3xl font-bold mb-4">{quickViewProduct.name}</h2>
                <div className="text-2xl font-mono text-white/80 mb-6">৳{quickViewProduct.price}</div>
                <p className="text-white/60 mb-8 leading-relaxed">{quickViewProduct.description}</p>
                <div className="space-y-6">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-white/30">Specifications</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(quickViewProduct.specs).map(([key, value]) => (
                      <div key={key} className="bg-white/5 p-3 rounded-xl border border-white/5">
                        <div className="text-[10px] uppercase text-white/30 font-bold mb-1">{key}</div>
                        <div className="text-sm font-mono">{value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Quick View Order Modal */}
      <AnimatePresence>
        {quickViewOrder && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickViewOrder(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-2xl bg-brand-card border border-brand-border rounded-3xl z-[110] p-8 md:p-12 overflow-y-auto max-h-[90vh]"
            >
              <button 
                onClick={() => setQuickViewOrder(null)}
                className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black rounded-full z-20 transition-colors no-print"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div id="print-area">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h2 className="text-3xl font-bold mb-2">Order Details</h2>
                    <p className="text-white/40 font-mono text-sm">{quickViewOrder.id}</p>
                  </div>
                  <button 
                    onClick={() => window.print()}
                    className="p-3 bg-brand-accent text-black rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2 font-bold text-sm no-print"
                  >
                    <Printer className="w-4 h-4" />
                    Print Order
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-white/30">Customer Information</h4>
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-white/40">Name</span>
                        <span className="text-sm font-bold">{quickViewOrder.customer}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-white/40">Email</span>
                        <span className="text-sm font-bold">{quickViewOrder.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-white/40">Phone</span>
                        <span className="text-sm font-bold">{quickViewOrder.phone}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-white/5">
                        <span className="text-sm text-white/40">Payment</span>
                        <span className="text-sm font-bold text-brand-accent">{quickViewOrder.paymentMethod}</span>
                      </div>
                      {quickViewOrder.transactionId && (
                        <div className="flex justify-between">
                          <span className="text-sm text-white/40">Trx ID</span>
                          <span className="text-sm font-mono font-bold">{quickViewOrder.transactionId}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-white/30">Shipping Address</h4>
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                      <p className="text-sm leading-relaxed">
                        {quickViewOrder.fullLocation}<br />
                        {quickViewOrder.thana}, {quickViewOrder.city}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-white/30">Order Items</h4>
                    <div className="space-y-4">
                      {quickViewOrder.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg bg-white/10 overflow-hidden flex-shrink-0">
                              {item.image ? (
                                <img src={item.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-white/20">
                                  {item.qty}x
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="text-sm font-bold">{item.name}</div>
                              <div className="text-xs text-white/30">Qty: {item.qty}</div>
                            </div>
                          </div>
                          <div className="text-sm font-mono font-bold text-brand-accent">৳{item.price}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="pt-6 border-t border-white/10 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-white/40">Subtotal</span>
                      <span className="text-sm font-mono">৳{quickViewOrder.total}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-white/40">Shipping</span>
                      <span className="text-sm font-mono">Free</span>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-white/10">
                      <span className="text-lg font-bold">Total</span>
                      <span className="text-lg font-mono font-bold text-brand-accent">৳{quickViewOrder.total}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add Category Modal */}
      <AnimatePresence>
        {isAddingCategory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddingCategory(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md bg-brand-card border border-brand-border rounded-3xl z-[110] p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-6">Add New Category</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/30">Category Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                    placeholder="e.g. Wearables"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setIsAddingCategory(false)}
                    className="flex-1 py-3 rounded-xl glass font-bold text-sm hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      if (newCategoryName.trim()) {
                        onAddCategory(newCategoryName.trim());
                        setNewCategoryName('');
                        setIsAddingCategory(false);
                      }
                    }}
                    className="flex-1 py-3 rounded-xl bg-brand-accent text-black font-bold text-sm hover:opacity-90 transition-opacity"
                  >
                    Add Category
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Edit Category Modal */}
      <AnimatePresence>
        {editingCategory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingCategory(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md bg-brand-card border border-brand-border rounded-3xl z-[110] p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-6">Edit Category</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/30">Category Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                    value={editingCategory.new}
                    onChange={(e) => setEditingCategory({...editingCategory, new: e.target.value})}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setEditingCategory(null)}
                    className="flex-1 py-3 rounded-xl glass font-bold text-sm hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      if (editingCategory.new.trim()) {
                        onUpdateCategory(editingCategory.old, editingCategory.new.trim());
                        setEditingCategory(null);
                      }
                    }}
                    className="flex-1 py-3 rounded-xl bg-brand-accent text-black font-bold text-sm hover:opacity-90 transition-opacity"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add Season Modal */}
      <AnimatePresence>
        {isAddingSeason && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddingSeason(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md bg-brand-card border border-brand-border rounded-3xl z-[110] p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-6">Add New Season</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/30">Season Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                    placeholder="e.g. Winter"
                    value={newSeasonName}
                    onChange={(e) => setNewSeasonName(e.target.value)}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setIsAddingSeason(false)}
                    className="flex-1 py-3 rounded-xl glass font-bold text-sm hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      if (newSeasonName.trim()) {
                        onAddSeason(newSeasonName.trim());
                        setNewSeasonName('');
                        setIsAddingSeason(false);
                      }
                    }}
                    className="flex-1 py-3 rounded-xl bg-blue-500 text-white font-bold text-sm hover:opacity-90 transition-opacity"
                  >
                    Add Season
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Edit Season Modal */}
      <AnimatePresence>
        {editingSeason && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingSeason(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md bg-brand-card border border-brand-border rounded-3xl z-[110] p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-6">Edit Season</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/30">Season Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent/50 transition-colors"
                    value={editingSeason.new}
                    onChange={(e) => setEditingSeason({...editingSeason, new: e.target.value})}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setEditingSeason(null)}
                    className="flex-1 py-3 rounded-xl glass font-bold text-sm hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      if (editingSeason.new.trim()) {
                        onUpdateSeason(editingSeason.old, editingSeason.new.trim());
                        setEditingSeason(null);
                      }
                    }}
                    className="flex-1 py-3 rounded-xl bg-blue-500 text-white font-bold text-sm hover:opacity-90 transition-opacity"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const AdminLoginView = ({ onLogin, googleSheetUrl }: { onLogin: () => void, googleSheetUrl: string }) => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!googleSheetUrl) {
      // Fallback to local check if URL is not set
      if (name.toLowerCase() === 'admin' && password === 'admin123') {
        onLogin();
      } else {
        setError(true);
        setTimeout(() => setError(false), 2000);
      }
      return;
    }

    setIsVerifying(true);
    try {
      let url;
      try {
        url = new URL(googleSheetUrl);
      } catch (e) {
        console.error("Invalid Google Sheet URL:", googleSheetUrl);
        setError(true);
        setTimeout(() => setError(false), 2000);
        setIsVerifying(false);
        return;
      }
      url.searchParams.append('action', 'verifyAdmin');
      url.searchParams.append('username', name);
      url.searchParams.append('password', password);

      const response = await fetch(url.toString(), {
        method: 'GET',
        redirect: 'follow'
      });
      const result = await response.json();
      
      if (result.verified) {
        onLogin();
      } else {
        setError(true);
        setTimeout(() => setError(false), 2000);
      }
    } catch (err) {
      console.error("Verification error:", err);
      // Fallback to local check on error
      if (name.toLowerCase() === 'admin' && password === 'admin123') {
        onLogin();
      } else {
        setError(true);
        setTimeout(() => setError(false), 2000);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="min-h-[80vh] flex items-center justify-center px-4"
    >
      <div className="w-full max-w-md p-8 rounded-3xl bg-brand-card border border-brand-border shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-brand-accent/10 flex items-center justify-center mx-auto mb-6">
          <Lock className="w-8 h-8 text-brand-accent" />
        </div>
        <h2 className="text-3xl font-bold text-center mb-2">Admin Access</h2>
        <p className="text-white/40 text-center mb-8">Please enter your administrator credentials to continue.</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-white/30">Admin Name</label>
            <input 
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Admin Name"
              className={cn(
                "w-full bg-white/5 border rounded-xl py-4 px-4 focus:outline-none transition-all",
                error ? "border-red-500 animate-shake" : "border-white/10 focus:border-brand-accent/50"
              )}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-white/30">Password</label>
            <div className="relative">
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={cn(
                  "w-full bg-white/5 border rounded-xl py-4 px-4 focus:outline-none transition-all",
                  error ? "border-red-500 animate-shake" : "border-white/10 focus:border-brand-accent/50"
                )}
              />
              {error && (
                <div className="absolute -bottom-6 left-0 text-[10px] text-red-500 font-bold uppercase tracking-wider">
                  Invalid administrator credentials
                </div>
              )}
            </div>
          </div>
          
          <button 
            type="submit"
            disabled={isVerifying}
            className="w-full py-4 rounded-xl bg-brand-accent text-black font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isVerifying ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <LogIn className="w-5 h-5" />
            )}
            {isVerifying ? 'Verifying...' : 'Authenticate'}
          </button>
        </form>
      </div>
    </motion.div>
  );
};

const LiveChat = ({ onChatUpdate }: { onChatUpdate?: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isJoined, setIsJoined] = useState(false);
  const [userData, setUserData] = useState({ name: '', email: '', whatsapp: '' });
  const [messages, setMessages] = useState<{ text: string, sender: 'user' | 'admin', timestamp: Date }[]>([]);
  const [input, setInput] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isJoined && !socketRef.current) {
      socketRef.current = io();
      
      socketRef.current.emit('join-chat', userData);

      socketRef.current.on('receive-message', (message) => {
        setMessages(prev => [...prev, { ...message, timestamp: new Date(message.timestamp) }]);
        if (onChatUpdate) onChatUpdate();
      });

      return () => {
        socketRef.current?.disconnect();
        socketRef.current = null;
      };
    }
  }, [isJoined, userData, onChatUpdate]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (userData.name && userData.email && userData.whatsapp) {
      setIsJoined(true);
    }
  };

  const handleSend = () => {
    if (input.trim() && socketRef.current) {
      socketRef.current.emit('send-message', {
        chatId: socketRef.current.id,
        text: input,
        sender: 'user'
      });
      setInput('');
      if (onChatUpdate) onChatUpdate();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-80 md:w-96 h-[500px] bg-brand-card border border-brand-border rounded-3xl shadow-2xl overflow-hidden flex flex-col mb-4"
          >
            <div className="p-4 bg-brand-accent flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-black" />
                <h3 className="font-bold text-black text-sm">Live Support</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-black/10 rounded-full transition-colors">
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            {!isJoined ? (
              <div className="flex-1 p-6 flex flex-col justify-center">
                <h4 className="text-xl font-bold mb-2">Welcome to Unika Support</h4>
                <p className="text-white/40 text-xs mb-6">Please fill in your details to start a live chat with our team.</p>
                <form onSubmit={handleJoin} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Name</label>
                    <input 
                      required
                      type="text" 
                      value={userData.name}
                      onChange={(e) => setUserData({...userData, name: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-brand-accent/50"
                      placeholder="Your Name"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">WhatsApp Number</label>
                    <input 
                      required
                      type="tel" 
                      value={userData.whatsapp}
                      onChange={(e) => setUserData({...userData, whatsapp: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-brand-accent/50"
                      placeholder="+1 234 567 890"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Email</label>
                    <input 
                      required
                      type="email" 
                      value={userData.email}
                      onChange={(e) => setUserData({...userData, email: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-brand-accent/50"
                      placeholder="your@email.com"
                    />
                  </div>
                  <button type="submit" className="w-full py-3 rounded-xl bg-brand-accent text-black font-bold text-sm mt-4">
                    Start Chat
                  </button>
                </form>
              </div>
            ) : (
              <>
                <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center p-4">
                      <div className="w-12 h-12 rounded-full bg-brand-accent/10 flex items-center justify-center mb-3">
                        <Sparkles className="w-6 h-6 text-brand-accent" />
                      </div>
                      <p className="text-xs text-white/40">Our team will be with you shortly. Feel free to ask anything!</p>
                    </div>
                  )}
                  {messages.map((msg, i) => (
                    <div key={i} className={cn(
                      "flex flex-col max-w-[80%]",
                      msg.sender === 'user' ? "ml-auto items-end" : "items-start"
                    )}>
                      <div className={cn(
                        "p-3 rounded-2xl text-xs",
                        msg.sender === 'user' 
                          ? "bg-brand-accent text-black font-medium rounded-tr-none" 
                          : "bg-white/5 border border-white/10 rounded-tl-none"
                      )}>
                        {msg.text}
                      </div>
                      <span className="text-[8px] text-white/20 mt-1">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t border-brand-border">
                  <div className="relative">
                    <input 
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                      placeholder="Type a message..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-4 pr-10 text-sm focus:outline-none focus:border-brand-accent/50"
                    />
                    <button 
                      onClick={handleSend}
                      className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5 text-brand-accent"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-brand-accent text-black rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>
    </div>
  );
};

const AdminChatView = ({ onChatUpdate }: { onChatUpdate?: () => void }) => {
  const [chats, setChats] = useState<any[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (onChatUpdate) onChatUpdate();
  }, [chats, messages, onChatUpdate]);

  useEffect(() => {
    socketRef.current = io();
    
    socketRef.current.emit('get-all-chats');

    socketRef.current.on('all-chats', (allChats) => {
      setChats(allChats);
    });

    socketRef.current.on('new-chat-request', (newChat) => {
      setChats(prev => [...prev, { ...newChat, messages: [], status: 'active' }]);
    });

    socketRef.current.on('receive-message', (message) => {
      setMessages(prev => [...prev, { ...message, timestamp: new Date(message.timestamp) }]);
    });

    socketRef.current.on('chat-updated', ({ chatId, message }) => {
      setChats(prev => prev.map(c => c.id === chatId ? { ...c, messages: [...c.messages, message] } : c));
    });

    socketRef.current.on('chat-history', (history) => {
      setMessages(history.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })));
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (selectedChatId && socketRef.current) {
      socketRef.current.emit('admin-join', selectedChatId);
    }
  }, [selectedChatId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (input.trim() && selectedChatId && socketRef.current) {
      socketRef.current.emit('send-message', {
        chatId: selectedChatId,
        text: input,
        sender: 'admin'
      });
      setInput('');
    }
  };

  const selectedChat = chats.find(c => c.id === selectedChatId);

  return (
    <div className="flex h-[600px] bg-brand-card border border-brand-border rounded-3xl overflow-hidden">
      {/* Chat List */}
      <div className="w-1/3 border-r border-brand-border flex flex-col">
        <div className="p-4 border-b border-brand-border bg-white/5">
          <h3 className="font-bold">Active Conversations</h3>
        </div>
        <div className="flex-1 overflow-y-auto">
          {chats.length === 0 ? (
            <div className="p-8 text-center text-white/20 text-sm">No active chats</div>
          ) : (
            chats.map(chat => (
              <button
                key={chat.id}
                onClick={() => setSelectedChatId(chat.id)}
                className={cn(
                  "w-full p-4 text-left border-b border-brand-border transition-colors",
                  selectedChatId === chat.id ? "bg-brand-accent/10 border-r-2 border-r-brand-accent" : "hover:bg-white/5"
                )}
              >
                <div className="font-bold text-sm mb-1">{chat.user.name}</div>
                <div className="text-[10px] text-white/40 truncate">{chat.user.email}</div>
                <div className="flex items-center gap-1 mt-2">
                  <Phone className="w-3 h-3 text-white/20" />
                  <span className="text-[10px] text-white/30">{chat.user.whatsapp}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col">
        {selectedChatId ? (
          <>
            <div className="p-4 border-b border-brand-border bg-white/5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">{selectedChat?.user.name}</h3>
                <span className="text-[10px] text-brand-accent font-bold uppercase tracking-wider">Active Now</span>
              </div>
            </div>
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((msg, i) => (
                <div key={i} className={cn(
                  "flex flex-col max-w-[70%]",
                  msg.sender === 'admin' ? "ml-auto items-end" : "items-start"
                )}>
                  <div className={cn(
                    "p-3 rounded-2xl text-sm",
                    msg.sender === 'admin' 
                      ? "bg-brand-accent text-black font-medium rounded-tr-none" 
                      : "bg-white/5 border border-white/10 rounded-tl-none"
                  )}>
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-white/20 mt-1">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-brand-border">
              <div className="relative">
                <input 
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type your reply..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:border-brand-accent/50"
                />
                <button 
                  onClick={handleSend}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-brand-accent text-black rounded-lg"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
              <MessageCircle className="w-8 h-8 text-white/20" />
            </div>
            <h3 className="text-xl font-bold mb-2">Select a conversation</h3>
            <p className="text-white/40 text-sm">Choose a chat from the left to start replying to customer inquiries.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const Navbar = ({ 
  cartCount, 
  onOpenCart, 
  onNavigate,
  currentView
}: { 
  cartCount: number, 
  onOpenCart: () => void, 
  onNavigate: (view: 'home' | 'shop' | 'categories' | 'support' | 'orders' | 'admin') => void,
  currentView: string
}) => (
  <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-brand-border">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <div className="flex items-center gap-8">
        <button 
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2"
        >
          <img 
            src="https://placehold.co/200x60/000000/FFFFFF/png?text=UnikaTech" 
            alt="UnikaTech Logo" 
            className="h-8 object-contain"
          />
        </button>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-white/60">
          <button 
            onClick={() => onNavigate('shop')} 
            className={cn("hover:text-brand-accent transition-colors", currentView === 'shop' && "text-brand-accent")}
          >
            Shop
          </button>
          <button 
            onClick={() => onNavigate('categories')} 
            className={cn("hover:text-brand-accent transition-colors", currentView === 'categories' && "text-brand-accent")}
          >
            Categories
          </button>
          <button 
            onClick={() => onNavigate('orders')} 
            className={cn("hover:text-brand-accent transition-colors", currentView === 'orders' && "text-brand-accent")}
          >
            Orders
          </button>
          <button 
            onClick={() => onNavigate('support')} 
            className={cn("hover:text-brand-accent transition-colors", currentView === 'support' && "text-brand-accent")}
          >
            Support
          </button>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <button className="p-2 text-white/60 hover:text-white transition-colors">
          <Search className="w-5 h-5" />
        </button>
        <button 
          onClick={onOpenCart}
          className="p-2 text-white/60 hover:text-white transition-colors relative"
        >
          <ShoppingBag className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute top-0 right-0 w-4 h-4 bg-brand-accent text-black text-[10px] font-bold rounded-full flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </div>
  </nav>
);

const ProductCard = ({ 
  product, 
  onAddToCart,
  onQuickView,
  onViewDetails
}: { 
  product: Product, 
  onAddToCart: (p: Product) => void,
  onQuickView: (p: Product) => void,
  onViewDetails: (p: Product) => void
}) => (
  <motion.div 
    layout
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="group relative bg-brand-card rounded-2xl border border-brand-border overflow-hidden hover:border-brand-accent/30 transition-all duration-500"
  >
    {(product as any).isSeasonal && (
      <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-brand-accent text-black text-[9px] font-bold uppercase tracking-wider shadow-lg">
        Spring Special
      </div>
    )}
    <div className="aspect-[4/3] overflow-hidden relative">
      <img 
        src={product.image} 
        alt={product.name}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
        <button 
          onClick={() => onQuickView(product)}
          className="p-3 bg-white text-black rounded-full hover:bg-brand-accent transition-colors shadow-xl"
          title="Quick View"
        >
          <Search className="w-5 h-5" />
        </button>
        <button 
          onClick={() => onViewDetails(product)}
          className="p-3 bg-white text-black rounded-full hover:bg-brand-accent transition-colors shadow-xl"
          title="View Details"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
    <div className="p-6">
      <div className="flex justify-between items-start mb-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-brand-accent mb-1 block">
            {product.category}
          </span>
          <h3 className="text-lg font-semibold">{product.name}</h3>
        </div>
        <div className="text-lg font-mono font-medium">৳{product.price}</div>
      </div>
      <p className="text-sm text-white/50 mb-6 line-clamp-2">{product.description}</p>
      
      <div className="grid grid-cols-2 gap-2 mb-6">
        {Object.entries(product.specs).slice(0, 2).map(([key, value]) => (
          <div key={key} className="bg-white/5 rounded-lg p-2 border border-white/5">
            <div className="text-[9px] uppercase text-white/30 font-bold">{key}</div>
            <div className="text-xs font-mono truncate">{value}</div>
          </div>
        ))}
      </div>

      <button 
        onClick={() => onAddToCart(product)}
        className="w-full py-3 rounded-xl bg-white text-black font-bold text-sm hover:bg-brand-accent transition-colors flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4" />
        Add to Cart
      </button>
    </div>
  </motion.div>
);

const BANGLADESH_CITIES = [
  "Bagerhat", "Bandarban", "Barguna", "Barisal", "Bhola", "Bogra", "Brahmanbaria", "Chandpur", 
  "Chittagong", "Chuadanga", "Comilla", "Cox's Bazar", "Dhaka", "Dinajpur", "Faridpur", "Feni", 
  "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jessore", "Jhalokati", "Jhenaidah", 
  "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", 
  "Lalmonirhat", "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj", 
  "Mymensingh", "Naogaon", "Narail", "Narayanganj", "Narsingdi", "Natore", "Nawabganj", "Netrokona", 
  "Nilphamari", "Noakhali", "Pabna", "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", 
  "Rangamati", "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", 
  "Tangail", "Thakurgaon"
].sort();

const CartDrawer = ({ 
  isOpen, 
  onClose, 
  cart, 
  onUpdateQuantity, 
  onRemove,
  onSubmitOrder
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  cart: { product: Product, quantity: number }[],
  onUpdateQuantity: (id: string, delta: number) => void,
  onRemove: (id: string) => void,
  onSubmitOrder: (formData: any) => void
}) => {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Dhaka',
    thana: '',
    fullLocation: '',
    paymentMethod: 'Cash on Delivery' as Order['paymentMethod'],
    transactionId: '',
    deliveryType: 'Standard' as 'Standard' | 'Express',
    promoCode: ''
  });
  const [copied, setCopied] = useState(false);
  const [promoApplied, setPromoApplied] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  
  let deliveryCharge = 0;
  if (formData.city === 'Dhaka') {
    deliveryCharge = formData.deliveryType === 'Express' ? 100 : 70;
  } else {
    deliveryCharge = 120;
  }

  if (promoApplied) {
    deliveryCharge = deliveryCharge * 0.5;
  }

  const total = subtotal + deliveryCharge;

  const handleApplyPromo = () => {
    if (formData.promoCode.trim().toUpperCase() === 'UT988') {
      setPromoApplied(true);
      alert('Promo code applied! 50% off delivery charge.');
    } else {
      alert('Invalid promo code.');
      setPromoApplied(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText('01872537867');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitOrder({ ...formData, total, deliveryCharge });
    setIsCheckingOut(false);
    setFormData({ 
      name: '', 
      email: '', 
      phone: '', 
      city: 'Dhaka', 
      thana: '', 
      fullLocation: '',
      paymentMethod: 'Cash on Delivery',
      transactionId: '',
      deliveryType: 'Standard',
      promoCode: ''
    });
    setPromoApplied(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-brand-card border-l border-brand-border z-[70] flex flex-col"
          >
            <div className="p-6 border-b border-brand-border flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                {isCheckingOut ? (
                  <button onClick={() => setIsCheckingOut(false)} className="hover:text-brand-accent transition-colors">
                    <ArrowRight className="w-5 h-5 rotate-180" />
                  </button>
                ) : (
                  <ShoppingBag className="w-5 h-5" />
                )}
                {isCheckingOut ? 'Checkout' : 'Your Cart'}
              </h2>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {!isCheckingOut ? (
                <div className="space-y-6">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-white/30 space-y-4 py-20">
                      <ShoppingBag className="w-12 h-12" />
                      <p className="font-medium">Your cart is empty</p>
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div key={item.product.id} className="flex gap-4">
                        <div className="w-20 h-20 rounded-xl overflow-hidden bg-white/5 border border-white/10 flex-shrink-0">
                          <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold truncate">{item.product.name}</h4>
                          <div className="text-sm font-mono text-white/50 mb-2">৳{item.product.price}</div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center bg-white/5 rounded-lg border border-white/10">
                              <button 
                                onClick={() => onUpdateQuantity(item.product.id, -1)}
                                className="p-1 hover:text-brand-accent transition-colors"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-8 text-center text-xs font-mono">{item.quantity}</span>
                              <button 
                                onClick={() => onUpdateQuantity(item.product.id, 1)}
                                className="p-1 hover:text-brand-accent transition-colors"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <button 
                              onClick={() => onRemove(item.product.id)}
                              className="p-1 text-white/20 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Full Name</label>
                    <input 
                      required
                      type="text"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-accent/50"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Email Address</label>
                    <input 
                      required
                      type="email"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-accent/50"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Phone Number</label>
                    <input 
                      required
                      type="tel"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-accent/50"
                      placeholder="01XXXXXXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">City</label>
                      <select 
                        required
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-accent/50 appearance-none"
                        value={formData.city}
                        onChange={(e) => setFormData({...formData, city: e.target.value, deliveryType: 'Standard'})}
                      >
                        {BANGLADESH_CITIES.map(city => (
                          <option key={city} value={city} className="bg-brand-bg text-white">{city}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Thana</label>
                      <input 
                        required
                        type="text"
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-accent/50"
                        placeholder="e.g. Gulshan"
                        value={formData.thana}
                        onChange={(e) => setFormData({...formData, thana: e.target.value})}
                      />
                    </div>
                  </div>

                  {formData.city === 'Dhaka' && (
                    <div className="space-y-2 pt-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Delivery Type</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setFormData({...formData, deliveryType: 'Standard'})}
                          className={cn(
                            "px-4 py-3 rounded-xl text-xs font-bold border transition-all text-left flex flex-col gap-1",
                            formData.deliveryType === 'Standard' 
                              ? "bg-brand-accent/10 border-brand-accent text-brand-accent" 
                              : "bg-white/5 border-white/10 text-white/60 hover:border-white/20"
                          )}
                        >
                          <span>Standard</span>
                          <span className="text-[10px] font-normal opacity-70">70 ৳ (2-3 Days)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({...formData, deliveryType: 'Express'})}
                          className={cn(
                            "px-4 py-3 rounded-xl text-xs font-bold border transition-all text-left flex flex-col gap-1",
                            formData.deliveryType === 'Express' 
                              ? "bg-brand-accent/10 border-brand-accent text-brand-accent" 
                              : "bg-white/5 border-white/10 text-white/60 hover:border-white/20"
                          )}
                        >
                          <span>Express</span>
                          <span className="text-[10px] font-normal opacity-70">100 ৳ (24 Hours)</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Full Location / Address</label>
                    <textarea 
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm h-24 focus:outline-none focus:border-brand-accent/50"
                      placeholder="House, Road, Block, Area details..."
                      value={formData.fullLocation}
                      onChange={(e) => setFormData({...formData, fullLocation: e.target.value})}
                    />
                  </div>

                  <div className="space-y-4 pt-4 border-t border-white/5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Promo Code</label>
                    <div className="flex gap-2">
                      <input 
                        type="text"
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-accent/50 uppercase"
                        placeholder="Enter code"
                        value={formData.promoCode}
                        onChange={(e) => setFormData({...formData, promoCode: e.target.value})}
                        disabled={promoApplied}
                      />
                      <button 
                        type="button"
                        onClick={handleApplyPromo}
                        disabled={promoApplied || !formData.promoCode}
                        className="px-6 py-3 rounded-xl bg-white/10 text-white font-bold hover:bg-white/20 transition-colors disabled:opacity-50"
                      >
                        {promoApplied ? 'Applied' : 'Apply'}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-white/5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Payment Method</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Cash on Delivery', 'bKash', 'Nagad', 'Upay'].map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setFormData({...formData, paymentMethod: method as any})}
                          className={cn(
                            "px-4 py-3 rounded-xl text-xs font-bold border transition-all",
                            formData.paymentMethod === method 
                              ? "bg-brand-accent border-brand-accent text-black" 
                              : "bg-white/5 border-white/10 text-white/60 hover:border-white/20"
                          )}
                        >
                          {method}
                        </button>
                      ))}
                    </div>

                    {formData.paymentMethod !== 'Cash on Delivery' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-2xl bg-brand-accent/5 border border-brand-accent/20 space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="text-[10px] font-bold uppercase tracking-widest text-brand-accent">Send Money to:</div>
                          <button 
                            type="button"
                            onClick={handleCopy}
                            className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-brand-accent hover:opacity-80 transition-opacity"
                          >
                            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            {copied ? 'Copied' : 'Copy Number'}
                          </button>
                        </div>
                        <div className="text-2xl font-mono font-bold text-center tracking-wider">01872537867</div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Transaction ID</label>
                          <input 
                            required
                            type="text"
                            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-accent/50"
                            placeholder="Enter Transaction ID or Number"
                            value={formData.transactionId}
                            onChange={(e) => setFormData({...formData, transactionId: e.target.value})}
                          />
                        </div>
                      </motion.div>
                    )}
                  </div>
                </form>
              )}
            </div>

            <div className="p-6 border-t border-brand-border bg-black/20">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Subtotal</span>
                  <span className="font-mono text-white/80">৳{subtotal.toFixed(2)}</span>
                </div>
                {isCheckingOut && (
                  <div className="flex justify-between text-sm">
                    <span className="text-white/50">
                      Delivery Charge {promoApplied && <span className="text-brand-accent text-[10px] ml-1 uppercase tracking-widest">(50% OFF)</span>}
                    </span>
                    <span className="font-mono text-white/80">৳{deliveryCharge.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-white/5">
                  <span className="text-white/80 font-bold">Total Amount</span>
                  <span className="font-mono text-lg font-bold text-brand-accent">৳{total.toFixed(2)}</span>
                </div>
              </div>
              {isCheckingOut ? (
                <button 
                  form="checkout-form"
                  type="submit"
                  className="w-full py-4 rounded-xl bg-brand-accent text-black font-bold hover:opacity-90 transition-opacity"
                >
                  Confirm Order
                </button>
              ) : (
                <button 
                  disabled={cart.length === 0}
                  onClick={() => setIsCheckingOut(true)}
                  className="w-full py-4 rounded-xl bg-brand-accent text-black font-bold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Checkout Now
                </button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const AboutView = () => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="min-h-screen pt-32 pb-24">
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-5xl font-bold mb-8 tracking-tight text-center">About Us</h1>
      <div className="prose prose-invert max-w-none">
        <p className="text-lg text-white/70 mb-6">Welcome to Unika Tech Shop, your premium destination for high-end technology and innovative gadgets.</p>
        <p className="text-lg text-white/70 mb-6">Founded with a passion for cutting-edge electronics, we strive to bring you the best smartphones, laptops, smartwatches, and accessories from top global brands. Our mission is to provide an exceptional shopping experience with top-tier customer service, ensuring you find exactly what you need to stay connected and productive.</p>
        <p className="text-lg text-white/70">We believe in the power of technology to transform lives, and we are committed to offering products that combine quality, performance, and style.</p>
      </div>
    </div>
  </motion.div>
);

const CareersView = () => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="min-h-screen pt-32 pb-24">
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-5xl font-bold mb-8 tracking-tight text-center">Careers</h1>
      <div className="prose prose-invert max-w-none text-center">
        <p className="text-lg text-white/70 mb-8">Join our team of tech enthusiasts and innovators.</p>
        <div className="p-8 rounded-3xl bg-brand-card border border-brand-border">
          <h3 className="text-xl font-bold mb-4">No open positions currently</h3>
          <p className="text-white/50">We are always looking for talented individuals. Feel free to send your resume to <a href="mailto:unikatechofficial@gmail.com" className="text-brand-accent hover:underline">unikatechofficial@gmail.com</a> and we'll keep it on file for future opportunities.</p>
        </div>
      </div>
    </div>
  </motion.div>
);

const PrivacyPolicyView = () => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="min-h-screen pt-32 pb-24">
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-5xl font-bold mb-8 tracking-tight text-center">Privacy Policy</h1>
      <div className="prose prose-invert max-w-none space-y-6 text-white/70">
        <p>At Unika Tech Shop, we take your privacy seriously. This Privacy Policy outlines how we collect, use, and protect your personal information.</p>
        <h3 className="text-xl font-bold text-white mt-8 mb-4">Information We Collect</h3>
        <p>We collect information you provide directly to us when you make a purchase, create an account, or contact our support team. This may include your name, email address, shipping address, and payment details.</p>
        <h3 className="text-xl font-bold text-white mt-8 mb-4">How We Use Your Information</h3>
        <p>We use the information we collect to process your orders, communicate with you about your purchases, and improve our services. We do not sell your personal information to third parties.</p>
        <h3 className="text-xl font-bold text-white mt-8 mb-4">Data Security</h3>
        <p>We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.</p>
      </div>
    </div>
  </motion.div>
);

const TermsOfServiceView = () => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="min-h-screen pt-32 pb-24">
    <div className="max-w-4xl mx-auto px-4">
      <h1 className="text-5xl font-bold mb-8 tracking-tight text-center">Terms of Service</h1>
      <div className="prose prose-invert max-w-none space-y-6 text-white/70">
        <p>Welcome to Unika Tech Shop. By accessing or using our website, you agree to be bound by these Terms of Service.</p>
        <h3 className="text-xl font-bold text-white mt-8 mb-4">1. General Conditions</h3>
        <p>We reserve the right to refuse service to anyone for any reason at any time. You understand that your content (not including credit card information), may be transferred unencrypted and involve transmissions over various networks.</p>
        <h3 className="text-xl font-bold text-white mt-8 mb-4">2. Products and Pricing</h3>
        <p>Prices for our products are subject to change without notice. We reserve the right at any time to modify or discontinue the Service (or any part or content thereof) without notice at any time.</p>
        <h3 className="text-xl font-bold text-white mt-8 mb-4">3. Accuracy of Billing and Account Information</h3>
        <p>We reserve the right to refuse any order you place with us. We may, in our sole discretion, limit or cancel quantities purchased per person, per household or per order.</p>
      </div>
    </div>
  </motion.div>
);

// --- Main App ---

export default function App() {
  const [cart, setCart] = useState<{ product: Product, quantity: number }[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  
  // Navigation & Quick View State
  const [view, setView] = useState<{ type: 'home' | 'shop' | 'categories' | 'support' | 'orders' | 'admin' | 'product' | 'about' | 'careers' | 'privacy' | 'terms', productId?: string }>({ type: 'home' });
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [heroSliderIndex, setHeroSliderIndex] = useState(0);
  const [localProducts, setLocalProducts] = useState<Product[]>([]);
  const [localCategories, setLocalCategories] = useState<string[]>(['All', ...PERMANENT_CATEGORIES]);
  const [localSeasons, setLocalSeasons] = useState<string[]>(['None', 'Spring', 'Summer', 'Fall', 'Winter']);
  const [localOrders, setLocalOrders] = useState<Order[]>([]);
  const [googleSheetUrl, setGoogleSheetUrl] = useState('https://script.google.com/macros/s/AKfycbxgtW7LDw9yZpcxaZnSFe425eaOakX-zKHVXFFsYfwZX0rNIanOwYrHoIs1tvd2QCqk/exec');
  const [bannerConfig, setBannerConfig] = useState({ 
    text: '🚀 Welcome to Unika Tech Shop', 
    discount: 'Discover the latest in high-end technology' 
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isBackgroundSyncing, setIsBackgroundSyncing] = useState(false);
  const [lastChatUpdate, setLastChatUpdate] = useState(Date.now());
  const isInitialMount = useRef(true);

  const handleChatUpdate = useCallback(() => {
    setLastChatUpdate(Date.now());
  }, []);

  // Fetch data from Google Sheets on load
  useEffect(() => {
    const fetchData = async () => {
      if (!googleSheetUrl) return;
      try {
        let url;
        try {
          url = new URL(googleSheetUrl);
        } catch (e) {
          console.error("Invalid Google Sheet URL:", googleSheetUrl);
          return;
        }
        url.searchParams.append('action', 'getData');
        
        const response = await fetch(url.toString(), {
          method: 'GET',
          redirect: 'follow'
        });
        
        if (response.ok) {
          const result = await response.json();
          if (result.status === 'success' && result.data) {
            if (result.data.products && result.data.products.length > 0) {
              setLocalProducts(result.data.products);
            }
            if (result.data.categories && result.data.categories.length > 0) {
              const fetchedCategories = result.data.categories;
              const mergedCategories = Array.from(new Set([...PERMANENT_CATEGORIES, ...fetchedCategories]));
              setLocalCategories(mergedCategories);
            }
            if (result.data.seasons && result.data.seasons.length > 0) {
              setLocalSeasons(result.data.seasons);
            }
            if (result.data.orders && result.data.orders.length > 0) {
              setLocalOrders(result.data.orders);
            }
            if (result.data.banner) {
              setBannerConfig(result.data.banner);
            }
          }
        } else {
          console.error("Failed to fetch data, status:", response.status);
        }
      } catch (error) {
        console.error("Failed to fetch data from Google Sheets:", error);
        // This usually happens due to CORS if the Apps Script is not deployed to be accessible by "Anyone"
      }
    };
    fetchData();
  }, [googleSheetUrl]);

  const triggerBackgroundSync = async (dataOverride?: any) => {
    if (!googleSheetUrl) return;

    setIsBackgroundSyncing(true);
    try {
      // Fetch active chats from our backend
      let chats = [];
      try {
        const chatsRes = await fetch('/api/chats');
        if (chatsRes.ok) {
          chats = await chatsRes.json();
        }
      } catch (e) {
        console.warn("Could not fetch chats for sync:", e);
      }

      const syncData = {
        products: dataOverride?.products || localProducts,
        categories: dataOverride?.categories || localCategories,
        seasons: dataOverride?.seasons || localSeasons,
        orders: dataOverride?.orders || localOrders,
        chats: chats,
        banner: dataOverride?.banner || bannerConfig,
        timestamp: new Date().toISOString()
      };

      await fetch(googleSheetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(syncData)
      });
      console.log("Background sync completed");
    } catch (error) {
      console.error("Background sync error:", error);
    } finally {
      setIsBackgroundSyncing(false);
    }
  };

  // Automatic sync when data changes
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const timer = setTimeout(() => {
      triggerBackgroundSync();
    }, 2000); // Debounce sync by 2 seconds

    return () => clearTimeout(timer);
  }, [localProducts, localCategories, localSeasons, localOrders, bannerConfig, googleSheetUrl, lastChatUpdate]);

  useEffect(() => {
    if (localProducts.length === 0) return;
    const timer = setInterval(() => {
      setHeroSliderIndex(prev => {
        if (isNaN(prev)) return 0;
        return (prev + 1) % localProducts.length;
      });
    }, 3000);
    return () => clearInterval(timer);
  }, [localProducts.length]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.product.id !== id));
  };

  const handleSubmitOrder = (formData: any) => {
    const items: Order['items'] = cart.map(item => ({
      name: item.product.name,
      price: item.product.price.toString(),
      qty: item.quantity,
      image: item.product.image
    }));

    if (formData.deliveryCharge > 0) {
      items.push({
        name: `Delivery Charge (${formData.deliveryType || 'Standard'})`,
        price: formData.deliveryCharge.toString(),
        qty: 1
      });
    }

    const newOrder: Order = {
      id: `UK-${Math.floor(Math.random() * 100000)}`,
      customer: formData.name,
      email: formData.email,
      phone: formData.phone,
      city: formData.city,
      thana: formData.thana,
      fullLocation: formData.fullLocation,
      paymentMethod: formData.paymentMethod,
      transactionId: formData.transactionId,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      total: formData.total.toFixed(2),
      status: 'Processing',
      items: items
    };

    setLocalOrders(prev => [newOrder, ...prev]);
    setCart([]);
    setIsCartOpen(false);
    setView({ type: 'orders' });
    window.scrollTo(0, 0);
    alert('Order placed successfully! Thank you for shopping with Unika.');
  };

  const filteredProducts = activeCategory === 'All' 
    ? localProducts 
    : localProducts.filter(p => p.category === activeCategory);

  const categories = localCategories.includes('All') ? localCategories : ['All', ...localCategories];

  const currentProduct = view.productId ? localProducts.find(p => p.id === view.productId) : null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Seasonal Banner */}
      <div className="bg-brand-accent text-black py-2 px-4 text-center text-[10px] font-bold tracking-[0.2em] uppercase z-[60]">
        {bannerConfig.text}: {bannerConfig.discount}
      </div>

      <Navbar 
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)} 
        onOpenCart={() => setIsCartOpen(true)}
        onNavigate={(type) => {
          setView({ type });
          window.scrollTo(0, 0);
        }}
        currentView={view.type}
      />

      <AnimatePresence mode="wait">
        {view.type === 'home' && (
          <motion.main 
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 pt-16"
          >
            {/* Hero Section */}
            <section className="relative h-[85vh] flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 z-0">
                <img 
                  src="https://picsum.photos/seed/springtech/1920/1080?blur=5" 
                  className="w-full h-full object-cover opacity-40"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-brand-bg/20 via-brand-bg/60 to-brand-bg" />
              </div>
              
              <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, ease: "easeOut" }}
                >
                  <span className="inline-block px-4 py-1.5 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-brand-accent text-xs font-bold tracking-widest uppercase mb-6">
                    Seasonal Collection 2026
                  </span>
                  <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16 mb-8">
                    <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold tracking-tighter text-gradient leading-[0.9] text-center lg:text-left">
                      SPRING<br />REFRESH.
                    </h1>
                    
                    <div className="relative w-40 h-56 md:w-48 md:h-64 lg:w-56 lg:h-72 group">
                      <div className="absolute inset-0 bg-brand-accent/20 blur-3xl rounded-full opacity-50 group-hover:opacity-100 transition-opacity" />
                      <div className="relative h-full w-full glass rounded-3xl border border-brand-accent/20 overflow-hidden shadow-2xl">
                        <AnimatePresence mode="wait">
                          {localProducts.length > 0 && (
                            <motion.div
                              key={isNaN(heroSliderIndex) ? 0 : heroSliderIndex}
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              transition={{ duration: 0.5 }}
                              onClick={() => {
                                const idx = isNaN(heroSliderIndex) || heroSliderIndex >= localProducts.length ? 0 : heroSliderIndex;
                                setView({ type: 'product', productId: localProducts[idx].id });
                                window.scrollTo(0, 0);
                              }}
                              className="absolute inset-0 p-4 flex flex-col cursor-pointer"
                            >
                              <div className="flex-1 overflow-hidden rounded-xl mb-3">
                                <img 
                                  src={localProducts[isNaN(heroSliderIndex) || heroSliderIndex >= localProducts.length ? 0 : heroSliderIndex].image} 
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <div className="space-y-1">
                                <div className="text-[10px] font-bold text-brand-accent uppercase tracking-widest truncate">
                                  {localProducts[isNaN(heroSliderIndex) || heroSliderIndex >= localProducts.length ? 0 : heroSliderIndex].category}
                                </div>
                                <div className="text-xs font-bold truncate">
                                  {localProducts[isNaN(heroSliderIndex) || heroSliderIndex >= localProducts.length ? 0 : heroSliderIndex].name}
                                </div>
                                <div className="text-xs font-mono text-white/60">
                                  ৳{localProducts[isNaN(heroSliderIndex) || heroSliderIndex >= localProducts.length ? 0 : heroSliderIndex].price}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
                  <p className="text-lg md:text-xl text-brand-accent font-bold max-w-2xl mx-auto mb-4">
                    {bannerConfig.text}: {bannerConfig.discount}
                  </p>
                  <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10">
                    Renew your setup with our curated spring collection. 
                    Lighter, faster, and built for the new season.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <button 
                      onClick={() => setView({ type: 'shop' })}
                      className="px-8 py-4 rounded-xl bg-brand-accent text-black font-bold hover:opacity-90 transition-opacity w-full sm:w-auto"
                    >
                      Explore Sale
                    </button>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Featured Products (Home) */}
            <section className="max-w-7xl mx-auto px-4 py-24">
              <div className="flex justify-between items-end mb-12">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight mb-2">Featured Products</h2>
                  <p className="text-white/50">Handpicked for the season.</p>
                </div>
                <button 
                  onClick={() => setView({ type: 'shop' })}
                  className="text-brand-accent text-sm font-bold flex items-center gap-2 hover:gap-3 transition-all"
                >
                  View All <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {localProducts.slice(0, 3).map(product => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    onAddToCart={addToCart} 
                    onQuickView={(p) => setQuickViewProduct(p)}
                    onViewDetails={(p) => {
                      setView({ type: 'product', productId: p.id });
                      window.scrollTo(0, 0);
                    }}
                  />
                ))}
              </div>
            </section>

            {/* Features Section */}
            <section className="bg-brand-card border-y border-brand-border py-24">
              <div className="max-w-7xl mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-brand-accent/10 flex items-center justify-center">
                      <Cpu className="w-6 h-6 text-brand-accent" />
                    </div>
                    <h3 className="text-xl font-bold">Next-Gen Hardware</h3>
                    <p className="text-white/50 text-sm leading-relaxed">
                      Every product in our shop is selected for its cutting-edge performance and innovative design.
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-brand-accent/10 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-brand-accent" />
                    </div>
                    <h3 className="text-xl font-bold">AI Support</h3>
                    <p className="text-white/50 text-sm leading-relaxed">
                      Our AI advisor is available 24/7 to help you find the perfect device for your specific workflow.
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-brand-accent/10 flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6 text-brand-accent" />
                    </div>
                    <h3 className="text-xl font-bold">Premium Experience</h3>
                    <p className="text-white/50 text-sm leading-relaxed">
                      From browsing to unboxing, we ensure a seamless and premium experience for every customer.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </motion.main>
        )}

        {view.type === 'shop' && (
          <motion.main 
            key="shop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 pt-32 pb-24"
          >
            <section className="max-w-7xl mx-auto px-4">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
                <div>
                  <h1 className="text-5xl font-bold tracking-tight mb-4">Shop All</h1>
                  <p className="text-white/50">Explore our complete collection of high-end technology.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={cn(
                        "px-4 py-2 rounded-full text-sm font-medium transition-all",
                        activeCategory === cat 
                          ? "bg-white text-black" 
                          : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map(product => (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      onAddToCart={addToCart} 
                      onQuickView={(p) => setQuickViewProduct(p)}
                      onViewDetails={(p) => {
                        setView({ type: 'product', productId: p.id });
                        window.scrollTo(0, 0);
                      }}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </section>
          </motion.main>
        )}

        {view.type === 'categories' && (
          <CategoriesView 
            categories={localCategories}
            products={localProducts}
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
              setView({ type: 'shop' });
            }} 
          />
        )}

        {view.type === 'support' && <SupportView />}

        {view.type === 'orders' && <OrdersView orders={localOrders} />}

        {view.type === 'admin' && (
          isAdminAuthenticated ? (
            <AdminView 
              products={localProducts}
              onAddProduct={(p) => setLocalProducts(prev => [p, ...prev])}
              onDeleteProduct={(id) => setLocalProducts(prev => prev.filter(p => p.id !== id))}
              onUpdateProduct={(p) => setLocalProducts(prev => prev.map(item => item.id === p.id ? p : item))}
              categories={localCategories}
              onAddCategory={(cat) => setLocalCategories(prev => [...prev, cat])}
              onDeleteCategory={(cat) => setLocalCategories(prev => prev.filter(c => c !== cat))}
              onUpdateCategory={(oldCat, newCat) => {
                setLocalCategories(prev => prev.map(c => c === oldCat ? newCat : c));
                setLocalProducts(prev => prev.map(p => p.category === oldCat ? { ...p, category: newCat } : p));
              }}
              bannerConfig={bannerConfig}
              onUpdateBanner={(config) => setBannerConfig(config)}
              onLogout={() => setIsAdminAuthenticated(false)}
              orders={localOrders}
              onUpdateOrderStatus={(id, status) => {
                setLocalOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
              }}
              onSyncChats={handleChatUpdate}
              googleSheetUrl={googleSheetUrl}
              onUpdateGoogleSheetUrl={(url) => setGoogleSheetUrl(url)}
              isBackgroundSyncing={isBackgroundSyncing}
              seasons={localSeasons}
              onAddSeason={(s) => setLocalSeasons(prev => [...prev, s])}
              onDeleteSeason={(s) => setLocalSeasons(prev => prev.filter(item => item !== s))}
              onUpdateSeason={(oldS, newS) => setLocalSeasons(prev => prev.map(s => s === oldS ? newS : s))}
            />
          ) : (
            <AdminLoginView onLogin={() => setIsAdminAuthenticated(true)} googleSheetUrl={googleSheetUrl} />
          )
        )}

        {view.type === 'product' && currentProduct && (
          <ProductDetailView 
            key="product-detail"
            product={currentProduct} 
            products={localProducts}
            onBack={() => setView({ type: 'shop' })}
            onAddToCart={addToCart}
          />
        )}

        {view.type === 'about' && <AboutView />}
        {view.type === 'careers' && <CareersView />}
        {view.type === 'privacy' && <PrivacyPolicyView />}
        {view.type === 'terms' && <TermsOfServiceView />}
      </AnimatePresence>

      <footer className="bg-brand-bg border-t border-brand-border py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2 space-y-6">
              <a href="/" className="flex items-center gap-2">
                <img 
                  src="https://placehold.co/200x60/000000/FFFFFF/png?text=UnikaTech" 
                  alt="UnikaTech Logo" 
                  className="h-10 object-contain"
                />
              </a>
              <p className="text-white/40 max-w-sm">
                Unika Tech Shop is a premium destination for high-end technology. 
                We believe in the power of innovation to change the world.
              </p>
              <div className="flex items-center gap-4">
                <a href="#" className="p-2 bg-white/5 rounded-lg hover:text-brand-accent transition-colors">
                  <Twitter className="w-5 h-5" />
                </a>
                <a href="#" className="p-2 bg-white/5 rounded-lg hover:text-brand-accent transition-colors">
                  <Instagram className="w-5 h-5" />
                </a>
                <a href="#" className="p-2 bg-white/5 rounded-lg hover:text-brand-accent transition-colors">
                  <Github className="w-5 h-5" />
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="font-bold mb-6 uppercase text-xs tracking-widest text-white/30">Shop</h4>
              <ul className="space-y-4 text-sm text-white/60">
                <li><a href="#" className="hover:text-brand-accent transition-colors">Laptops</a></li>
                <li><a href="#" className="hover:text-brand-accent transition-colors">Smartphones</a></li>
                <li><a href="#" className="hover:text-brand-accent transition-colors">Audio</a></li>
                <li><a href="#" className="hover:text-brand-accent transition-colors">Accessories</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-6 uppercase text-xs tracking-widest text-white/30">Company</h4>
              <ul className="space-y-4 text-sm text-white/60">
                <li><button onClick={() => { setView({ type: 'about' }); window.scrollTo(0, 0); }} className="hover:text-brand-accent transition-colors">About Us</button></li>
                <li><button onClick={() => { setView({ type: 'careers' }); window.scrollTo(0, 0); }} className="hover:text-brand-accent transition-colors">Careers</button></li>
                <li><button onClick={() => { setView({ type: 'privacy' }); window.scrollTo(0, 0); }} className="hover:text-brand-accent transition-colors">Privacy Policy</button></li>
                <li><button onClick={() => { setView({ type: 'terms' }); window.scrollTo(0, 0); }} className="hover:text-brand-accent transition-colors">Terms of Service</button></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-brand-border flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-white/20 font-medium">
            <p>© 2024 UNIKA TECH SHOP. ALL RIGHTS RESERVED.</p>
            <div className="flex items-center gap-6">
              <button 
                onClick={() => {
                  setView({ type: 'admin' });
                  window.scrollTo(0, 0);
                }}
                className="hover:text-brand-accent transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Lock className="w-3 h-3" />
                DESIGNED BY UNIKA
              </button>
              <span>POWERED BY GEMINI</span>
            </div>
          </div>
        </div>
      </footer>

      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cart={cart}
        onUpdateQuantity={updateQuantity}
        onRemove={removeFromCart}
        onSubmitOrder={handleSubmitOrder}
      />

      <QuickView 
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={addToCart}
      />

      <LiveChat onChatUpdate={handleChatUpdate} />
    </div>
  );
}
