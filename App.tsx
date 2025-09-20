import React, { useState, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { AiAssistant } from './components/AiAssistant';
import { useAccountingData } from './hooks/useAccountingData';
import { Page, PartyType, Order, OrderStatus, Item, Party } from './types';
import { DashboardCard } from './components/DashboardCard';
import { IncomeExpenseTrendChart } from './components/IncomeExpenseTrendChart';
import { BanknotesIcon, CreditCardIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon, ChatBubbleBottomCenterTextIcon, PencilIcon, PlusCircleIcon, ShareIcon } from './components/icons';
import { formatCurrency, formatDate } from './utils';
import { ItemModal } from './components/ItemModal';
import { PartyModal } from './components/PartyModal';
import { OrderModal } from './components/OrderModal';
import { ShareInvoiceModal } from './components/ShareInvoiceModal';

const App: React.FC = () => {
    const [activePage, setActivePage] = useState<Page>('dashboard');
    const [editingOrder, setEditingOrder] = useState<Order | null>(null);
    const [orderToShare, setOrderToShare] = useState<Order | null>(null);
    const [isItemModalOpen, setItemModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Item | null>(null);
    const [isPartyModalOpen, setPartyModalOpen] = useState(false);
    const [editingParty, setEditingParty] = useState<Party | null>(null);
    const [isOrderModalOpen, setOrderModalOpen] = useState(false);
    const [isAiAssistantOpen, setAiAssistantOpen] = useState(false);
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    const { 
        items,
        parties,
        orders,
        addItem,
        updateItem,
        addParty,
        updateParty,
        addOrder,
        updateOrder,
    } = useAccountingData();

    const getParty = (partyId: string) => parties.find(p => p.id === partyId);

    // Calculations for the dashboard from orders
    const totalIncome = useMemo(() => orders.filter(o => getParty(o.partyId)?.type === PartyType.CUSTOMER && o.status === OrderStatus.COMPLETED).reduce((sum, o) => sum + o.amount, 0), [orders, parties]);
    const totalExpenses = useMemo(() => orders.filter(o => getParty(o.partyId)?.type === PartyType.SUPPLIER && o.status === OrderStatus.COMPLETED).reduce((sum, o) => sum + o.amount, 0), [orders, parties]);
    const netProfit = totalIncome - totalExpenses;
    const overdueOrders = useMemo(() => orders.filter(o => new Date(o.dueDate) < new Date() && o.status !== OrderStatus.COMPLETED).reduce((sum, o) => sum + o.amount, 0), [orders]);

    const chartData = useMemo(() => {
        const monthlyData: { [key: string]: { income: number; expenses: number } } = {};

        orders.forEach(order => {
            if (order.status !== OrderStatus.COMPLETED) return;

            const month = new Date(order.date).toLocaleString('default', { month: 'short', year: '2-digit' });
            if (!monthlyData[month]) {
                monthlyData[month] = { income: 0, expenses: 0 };
            }
            const party = getParty(order.partyId);
            if (party?.type === PartyType.CUSTOMER) {
                monthlyData[month].income += order.amount;
            } else if (party?.type === PartyType.SUPPLIER) {
                monthlyData[month].expenses += order.amount;
            }
        });

        const sortedMonths = Object.keys(monthlyData).sort((a, b) => {
            const [monthA, yearA] = a.split(' ');
            const [monthB, yearB] = b.split(' ');
            const dateA = new Date(`1 ${monthA} 20${yearA}`);
            const dateB = new Date(`1 ${monthB} 20${yearB}`);
            return dateA.getTime() - dateB.getTime();
        });

        return sortedMonths.map(month => ({
            name: month,
            income: monthlyData[month].income,
            expenses: monthlyData[month].expenses,
        }));
    }, [orders, parties]);

    // Item Modal Handlers
    const handleOpenItemModal = (item: Item | null) => {
        setEditingItem(item);
        setItemModalOpen(true);
    };
    const handleCloseItemModal = () => {
        setEditingItem(null);
        setItemModalOpen(false);
    };
    const handleSaveItem = (itemData: Omit<Item, 'id'> | Item) => {
        if ('id' in itemData) {
            updateItem(itemData as Item);
        } else {
            addItem(itemData);
        }
        handleCloseItemModal();
    };

    // Party Modal Handlers
    const handleOpenPartyModal = (party: Party | null) => {
        setEditingParty(party);
        setPartyModalOpen(true);
    };
    const handleClosePartyModal = () => {
        setEditingParty(null);
        setPartyModalOpen(false);
    };
    const handleSaveParty = (partyData: Omit<Party, 'id'> | Party) => {
        if ('id' in partyData) {
            updateParty(partyData as Party);
        } else {
            addParty(partyData);
        }
        handleClosePartyModal();
    };

    // Order Modal Handlers
    const handleOpenOrderModal = (order: Order | null) => {
        setEditingOrder(order);
        setOrderModalOpen(true);
    };
    const handleCloseOrderModal = () => {
        setEditingOrder(null);
        setOrderModalOpen(false);
    };
    const handleSaveOrder = (orderData: Omit<Order, 'id'> | Order) => {
        if ('id' in orderData) {
            updateOrder(orderData as Order);
            handleCloseOrderModal();
        } else {
            const newOrder = addOrder(orderData);
            setEditingOrder(newOrder); // Keep modal open for sharing
        }
    };
    
    const handleOpenShareModal = (order: Order) => {
        setOrderToShare(order);
    };

    const renderPage = () => {
        switch (activePage) {
            case 'dashboard':
                const recentOrders = orders.slice(0, 5);
                return (
                    <div className="p-4 sm:p-6 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <DashboardCard title="Total Revenue" value={formatCurrency(totalIncome)} icon={<ArrowTrendingUpIcon className="w-6 h-6 text-green-500" />} />
                            <DashboardCard title="Total Expenses" value={formatCurrency(totalExpenses)} icon={<ArrowTrendingDownIcon className="w-6 h-6 text-red-500" />} />
                            <DashboardCard title="Net Profit" value={formatCurrency(netProfit)} icon={<BanknotesIcon className="w-6 h-6 text-indigo-500" />} />
                            <DashboardCard title="Overdue Orders" value={formatCurrency(overdueOrders)} icon={<CreditCardIcon className="w-6 h-6 text-yellow-500" />} />
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                             <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
                                <h2 className="text-lg font-semibold text-text-primary mb-4">Income vs Expense</h2>
                                <IncomeExpenseTrendChart data={chartData} />
                            </div>
                            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
                                <h2 className="text-lg font-semibold text-text-primary mb-4">Recent Orders</h2>
                                <div className="overflow-x-auto">
                                    {recentOrders.length > 0 ? (
                                        <table className="w-full">
                                            <tbody>
                                                {recentOrders.map(o => (
                                                    <tr key={o.id} className="border-b last:border-b-0">
                                                        <td className="py-3 pr-2">
                                                            <div className="font-medium text-text-primary">Order #{o.orderNumber}</div>
                                                            <div className="text-sm text-text-secondary">{getParty(o.partyId)?.name}</div>
                                                        </td>
                                                        <td className={`py-3 pl-2 text-right font-medium`}>
                                                            {formatCurrency(o.amount)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-gray-500">No recent orders.</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'reports':
                return (
                    <div className="p-4 sm:p-6 space-y-6">
                        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
                            <h2 className="text-xl font-semibold text-text-primary mb-4">Year-to-Date Financial Summary</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm font-medium text-text-secondary">Total Revenue</p>
                                    <p className="text-2xl sm:text-3xl font-bold text-green-600">{formatCurrency(totalIncome)}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm font-medium text-text-secondary">Total Expenses</p>
                                    <p className="text-2xl sm:text-3xl font-bold text-red-600">{formatCurrency(totalExpenses)}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm font-medium text-text-secondary">Net Profit</p>
                                    <p className="text-2xl sm:text-3xl font-bold text-indigo-600">{formatCurrency(netProfit)}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
                            <h2 className="text-lg font-semibold text-text-primary mb-4">Income vs Expense Trend</h2>
                            <IncomeExpenseTrendChart data={chartData} />
                        </div>
                    </div>
                );
            case 'items':
                return (
                    <div className="p-4 sm:p-6">
                        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-semibold text-text-primary">All Items</h2>
                                <button onClick={() => handleOpenItemModal(null)} className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-600 transition-colors">
                                    <PlusCircleIcon className="w-5 h-5" />
                                    <span className="hidden sm:inline">New Item</span>
                                </button>
                            </div>
                           <div className="overflow-x-auto">
                             <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b">
                                        <th className="p-3">Item Name</th>
                                        <th className="p-3 hidden md:table-cell">Description</th>
                                        <th className="p-3 text-right">Price</th>
                                        <th className="p-3 text-right">Stock</th>
                                        <th className="p-3 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map(item => (
                                        <tr key={item.id} className="border-b hover:bg-gray-50">
                                            <td className="p-3 font-medium">{item.name}</td>
                                            <td className="p-3 text-sm text-text-secondary hidden md:table-cell">{item.description}</td>
                                            <td className="p-3 text-right">{formatCurrency(item.price)}</td>
                                            <td className="p-3 text-right">{item.stock}</td>
                                            <td className="p-3 text-center">
                                                <button onClick={() => handleOpenItemModal(item)} className="text-indigo-600 hover:text-indigo-900">
                                                    <PencilIcon className="w-5 h-5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                             </table>
                           </div>
                        </div>
                    </div>
                );
            case 'parties':
                return (
                    <div className="p-4 sm:p-6">
                        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-semibold text-text-primary">All Parties</h2>
                                <button onClick={() => handleOpenPartyModal(null)} className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-600 transition-colors">
                                    <PlusCircleIcon className="w-5 h-5" />
                                    <span className="hidden sm:inline">New Party</span>
                                </button>
                            </div>
                           <div className="overflow-x-auto">
                             <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b">
                                        <th className="p-3">Name</th>
                                        <th className="p-3">Type</th>
                                        <th className="p-3 hidden md:table-cell">Email</th>
                                        <th className="p-3 hidden md:table-cell">Phone</th>
                                        <th className="p-3 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {parties.map(party => (
                                        <tr key={party.id} className="border-b hover:bg-gray-50">
                                            <td className="p-3 font-medium">{party.name}</td>
                                            <td className="p-3">
                                                 <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                                    party.type === PartyType.CUSTOMER ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800'
                                                }`}>
                                                    {party.type}
                                                </span>
                                            </td>
                                            <td className="p-3 hidden md:table-cell">{party.email}</td>
                                            <td className="p-3 hidden md:table-cell">{party.phone}</td>
                                            <td className="p-3 text-center">
                                                <button onClick={() => handleOpenPartyModal(party)} className="text-indigo-600 hover:text-indigo-900">
                                                    <PencilIcon className="w-5 h-5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                             </table>
                           </div>
                        </div>
                    </div>
                );
            case 'orders':
                return (
                    <div className="p-4 sm:p-6">
                        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-semibold text-text-primary">All Orders</h2>
                                <button onClick={() => handleOpenOrderModal(null)} className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-600 transition-colors">
                                    <PlusCircleIcon className="w-5 h-5" />
                                    <span className="hidden sm:inline">New Order</span>
                                </button>
                            </div>
                           <div className="overflow-x-auto">
                             <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b">
                                        <th className="p-3">Order #</th>
                                        <th className="p-3">Party</th>
                                        <th className="p-3 hidden md:table-cell">Date</th>
                                        <th className="p-3">Status</th>
                                        <th className="p-3 text-right">Amount</th>
                                        <th className="p-3 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map(order => (
                                        <tr key={order.id} className="border-b hover:bg-gray-50">
                                            <td className="p-3 font-medium">{order.orderNumber}</td>
                                            <td className="p-3">{getParty(order.partyId)?.name}</td>
                                            <td className="p-3 hidden md:table-cell">{formatDate(order.date)}</td>
                                             <td className="p-3">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${
                                                    order.status === OrderStatus.COMPLETED ? 'bg-green-100 text-green-800' :
                                                    order.status === OrderStatus.PENDING ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="p-3 text-right">{formatCurrency(order.amount)}</td>
                                            <td className="p-3">
                                                <div className="flex justify-center items-center space-x-2">
                                                    <button onClick={() => handleOpenOrderModal(order)} className="text-indigo-600 hover:text-indigo-900" aria-label={`Edit order ${order.orderNumber}`}>
                                                        <PencilIcon className="w-5 h-5" />
                                                    </button>
                                                    <button onClick={() => handleOpenShareModal(order)} className="text-gray-500 hover:text-indigo-600" aria-label={`Share order ${order.orderNumber}`}>
                                                        <ShareIcon className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                             </table>
                           </div>
                        </div>
                    </div>
                );
            case 'settings':
                return <div className="p-6 text-center text-gray-500">Settings page is under construction.</div>;
            default:
                return null;
        }
    };

    return (
        <div className="flex h-screen bg-gray-100 font-sans">
            <Sidebar activePage={activePage} setActivePage={setActivePage} isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header 
                    title={activePage.charAt(0).toUpperCase() + activePage.slice(1)} 
                    onMenuClick={() => setSidebarOpen(true)}
                />
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100">
                    {renderPage()}
                </main>
            </div>
            {isItemModalOpen && <ItemModal onClose={handleCloseItemModal} onSave={handleSaveItem} itemToEdit={editingItem} />}
            {isPartyModalOpen && <PartyModal onClose={handleClosePartyModal} onSave={handleSaveParty} partyToEdit={editingParty} />}
            {isOrderModalOpen && <OrderModal onClose={handleCloseOrderModal} onSave={handleSaveOrder} orderToEdit={editingOrder} parties={parties} onShare={handleOpenShareModal} />}
            {orderToShare && <ShareInvoiceModal order={orderToShare} partyName={getParty(orderToShare.partyId)?.name || 'Unknown Party'} onClose={() => setOrderToShare(null)} />}
            <AiAssistant isOpen={isAiAssistantOpen} onClose={() => setAiAssistantOpen(false)} orders={orders} parties={parties} />
            <button
                onClick={() => setAiAssistantOpen(true)}
                className="fixed bottom-6 right-6 bg-primary text-white p-4 rounded-full shadow-lg hover:bg-indigo-600 transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                aria-label="Open AI Assistant"
            >
                <ChatBubbleBottomCenterTextIcon className="w-6 h-6" />
            </button>
        </div>
    );
};

export default App;
