import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Header } from "./components/layout/Header";
import { ChatWindow } from "./components/chat/ChatWindow";
import { OrderCart } from "./components/order/OrderCart";
import { MenuBrowser } from "./components/menu/MenuBrowser";
import { MenuUpload } from "./components/menu/MenuUpload";
import { OrderHistory } from "./components/order/OrderHistory";
import { useChat } from "./hooks/useChat";
import { useMenu } from "./hooks/useMenu";
import { useOrders } from "./hooks/useOrders";
import { useEffect } from "react";
import "./styles/globals.css";

function ChatPage() {
  const { messages, isLoading, sendMessage, clearChat, sessionId, lastOrderUpdate } = useChat();
  const { currentOrder, isLoading: orderLoading, refreshOrder } = useOrders(sessionId);

  useEffect(() => {
    if (lastOrderUpdate) {
      refreshOrder();
    }
  }, [lastOrderUpdate, refreshOrder]);

  return (
    <div className="chat-page">
      <ChatWindow
        messages={messages}
        isLoading={isLoading}
        onSend={sendMessage}
        onClear={clearChat}
      />
      <OrderCart
        order={currentOrder}
        isLoading={orderLoading}
        onChatAction={sendMessage}
      />
    </div>
  );
}

function MenuPage() {
  const { items, categories, selectedCategory, filterByCategory, selectedTags, toggleTag, isLoading } = useMenu();
  const { sendMessage } = useChat();

  const handleAddToOrder = (itemName: string) => {
    sendMessage(`Add ${itemName} to my order`);
  };

  return (
    <div className="menu-page">
      <MenuUpload />
      <MenuBrowser
        items={items}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={filterByCategory}
        selectedTags={selectedTags}
        onToggleTag={toggleTag}
        onAddToOrder={handleAddToOrder}
        isLoading={isLoading}
      />
    </div>
  );
}

function OrderPage() {
  const sessionId = localStorage.getItem("restaurant_session_id") || "";
  const { orderHistory, refreshHistory } = useOrders(sessionId);

  return (
    <div className="order-page">
      <OrderHistory orders={orderHistory} onRefresh={refreshHistory} />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Header />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<ChatPage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/orders" element={<OrderPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
