import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = '/api';

export default function App() {
  const [activeMode, setActiveMode] = useState('guest');
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contributions, setContributions] = useState([]);
  const [brands, setBrands] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [selectedGoalForShagun, setSelectedGoalForShagun] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [shagunAmount, setShagunAmount] = useState(2100);
  const [upiApp, setUpiApp] = useState('Google Pay (GPay)');
  const [message, setMessage] = useState('');
  const [contributing, setContributing] = useState(false);
  const [selectedBrandId, setSelectedBrandId] = useState(null);
  const [voucherAmount, setVoucherAmount] = useState(2500);
  const [voucherGuestName, setVoucherGuestName] = useState('');
  const [voucherMode, setVoucherMode] = useState('individual');
  const [voucherMessage, setVoucherMessage] = useState('');
  const [voucherContributing, setVoucherContributing] = useState(false);
  const [physicalGiftTitle, setPhysicalGiftTitle] = useState('');
  const [physicalGiftBrand, setPhysicalGiftBrand] = useState('');
  const [physicalGiftValue, setPhysicalGiftValue] = useState(8500);
  const [physicalGuestName, setPhysicalGuestName] = useState('');
  const [physicalGiftNote, setPhysicalGiftNote] = useState('');
  const [physicalContributing, setPhysicalContributing] = useState(false);
  const [selectedWaEntryId, setSelectedWaEntryId] = useState(null);
  const [waTone, setWaTone] = useState('respectful');
  const [monthlySavings, setMonthlySavings] = useState(45000);
  const [guestbookFilter, setGuestbookFilter] = useState('all');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [upiModalOpen, setUpiModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [pendingUpiTx, setPendingUpiTx] = useState(null);
  const [addGoalPanelOpen, setAddGoalPanelOpen] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalCategory, setNewGoalCategory] = useState('Future & Renovations');
  const [newGoalTarget, setNewGoalTarget] = useState(500000);

  useEffect(() => { fetchGoals(); fetchBrands(); fetchContributions(); }, []);

  const fetchGoals = async () => {
    try {
      const res = await axios.get(`${API_BASE}/goals`);
      setGoals(res.data.data || []);
    } catch (err) { console.error(err); }
  };

  const fetchBrands = async () => {
    try {
      const res = await axios.get(`${API_BASE}/brands`);
      setBrands(res.data.data || []);
      if (!selectedBrandId && res.data.data?.length > 0) setSelectedBrandId(res.data.data[0].id);
    } catch (err) { console.error(err); }
  };

  const fetchContributions = async () => {
    try {
      const res = await axios.get(`${API_BASE}/contributions`);
      setContributions(res.data.data || []);
    } catch (err) { console.error(err); }
  };

  const formatINR = (num) => {
    const amount = num || 0;
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  const showFeedback = (type, msg) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback(null), 5000);
  };

  const handleShagunPreset = (amount) => {
    setShagunAmount(amount);
  };

  const handleCashShagun = async (e) => {
    e.preventDefault();
    if (!selectedGoalForShagun) { showFeedback('error', 'Please select a dream bucket!'); return; }
    if (!guestName || shagunAmount < 101) { showFeedback('error', 'Please enter your name and a Shagun amount of at least ₹101.'); return; }
    setContributing(true);
    try {
      const res = await axios.post(`${API_BASE}/contribute/upi`, {
        goal_id: selectedGoalForShagun,
        guest_name: guestName,
        guest_phone: '9999999999',
        amount: shagunAmount,
        shagun_blessing: message || 'Sending our heartfelt aashirwad and warm wishes!',
        payment_method: upiApp,
      });
      if (res.data.status === 'success') {
        setPendingUpiTx({
          goalId: selectedGoalForShagun,
          targetTitle: goals.find(g => g.id === selectedGoalForShagun)?.title || '',
          guestName,
          amount: shagunAmount,
          paymentMethod: upiApp,
        });
        setUpiModalOpen(true);
        showFeedback('success', `Shagun of ₹${shagunAmount.toLocaleString('en-IN')} received!`);
        setGuestName('');
        setMessage('');
      }
    } catch (err) { console.error(err); showFeedback('error', 'Failed to process contribution.'); }
    finally { setContributing(false); }
  };

  const confirmSimulatedUpi = async () => {
    if (!pendingUpiTx) return;
    try {
      const goal = goals.find(g => g.id === pendingUpiTx.goalId);
      if (goal) {
        goal.raised_amount = (goal.raised_amount || 0) + pendingUpiTx.amount;
        setGoals([...goals]);
      }
      const newContrib = {
        id: 'c_' + Date.now(),
        type: 'shagun',
        guestName: pendingUpiTx.guestName,
        targetTitle: pendingUpiTx.targetTitle,
        amount: pendingUpiTx.amount,
        paymentMethod: pendingUpiTx.paymentMethod,
        date: new Date().toLocaleDateString('en-IN'),
        thankYouSent: false,
      };
      setContributions([newContrib, ...contributions]);
      setUpiModalOpen(false);
      setPendingUpiTx(null);
      showFeedback('success', 'Thank you for blessing Aarav & Meera!');
      fetchGoals();
      fetchContributions();
    } catch (err) { console.error(err); }
  };

  const renderGuestGoals = () => goals.map((goal) => {
    const pct = Math.min(100, Math.round(((goal.raised_amount || 0) / goal.target_amount) * 100));
    return (
      <div key={goal.id} className='bg-[#fcf8f2] border border-[#dfd0be] rounded-lg p-6 shadow-sm'>
        <div className='flex justify-between items-start gap-2'>
          <div>
            <span className='inline-block bg-[#f7ebe0] text-[#7d2e12] border border-[#c98a6b] px-3 py-1 rounded-full text-xs font-bold mb-1'>{goal.category}</span>
            <h3 className='text-lg font-bold text-[#261b15] mb-1'>{goal.title}</h3>
          </div>
          <span className='bg-[#f5ebd9] text-[#8f6524] border border-[#dfd0be] px-3 py-1 rounded-full text-xs font-bold'>{pct}%</span>
        </div>
        <div className='flex justify-between items-baseline gap-2'>
          <span className='font-bold text-[#261b15]'>₹{Math.round(goal.raised_amount).toLocaleString('en-IN')}</span>
          <span className='text-xs text-[#57483f]'>Target: {formatINR(goal.target_amount)}</span>
        </div>
        <div className='h-2 bg-[#e4d4c0] rounded-full overflow-hidden mt-3'>
          <div className='progress-fill-shagun h-full' style={{ width: pct + '%' }}></div>
        </div>
        <button onClick={() => { setSelectedGoalForShagun(goal.id); setActiveMode('guest'); }} className='w-full bg-[#b84a24] text-white px-6 py-2.5 rounded-full font-bold text-xs uppercase transition-colors hover:bg-[#9c3c1b]'>
          Contribute Shagun
        </button>
      </div>
    );
  });

  return (
    <div className='min-h-screen bg-[#f9f3eb] text-[#261b15] font-body'>

      <div className='flex gap-3 mb-8'>
        <button onClick={() => setActiveMode('guest')} className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${activeMode === 'guest' ? 'bg-[#b84a24] text-white' : 'text-[#57483f] hover:bg-[#f3e9dc]'}`}>Guest View</button>
        <button onClick={() => setActiveMode('couple')} className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${activeMode === 'couple' ? 'bg-[#b84a24] text-white' : 'text-[#57483f] hover:bg-[#f3e9dc]'}`}>Couple Dashboard</button>
      </div>

      {activeMode === 'guest' && (
        <main className='max-w-5xl mx-auto pb-10'>
          {feedback && (
            <div className={`p-3 rounded border flex items-center gap-2 mb-6 ${feedback.type === 'error' ? 'bg-[#fbe8e8] text-[#b82929] border-[#b82929]' : feedback.type === 'success' ? 'bg-[#e1efe9] text-[#13473d] border-[#b5d6c9]' : 'bg-[#f5ebd9] text-[#261b15] border-[#dfd0be]'}`}>{feedback.msg}</div>
          )}
          <div className='grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8'>
            {goals.map((goal, i) => (
              <div key={goal.id} className='bg-[#f3e9dc] border border-[#dfd0be] rounded-[28px_28px_6px_6px] p-6 text-center shadow-sm'>
                <span className='text-xs font-bold text-[#57483f] uppercase tracking-wider block mb-2'>{goal.category}</span>
                <div className='text-2xl font-bold text-[#261b15] mb-1'>{formatINR(goal.raised_amount)}</div>
                <span className='text-xs font-bold text-[#1d6356]'>Target: {formatINR(goal.target_amount)}</span>
              </div>
            ))}
          </div>

            <section className='mb-8'>
              <div className='flex justify-between items-end gap-4 mb-4 border-b border-[#dfd0be] pb-2'>
                <div>
                  <h2 className='font-headline text-xl font-bold text-[#261b15] mb-1'>Dream List & Shagun Buckets</h2>
                  <p className='text-[#57483f] text-sm'>Choose a milestone you would like to bless, contribute an auspicious Shagun via UPI, or co-sponsor a big-ticket bucket with friends and family.</p>
                </div>
                <span className='inline-block bg-[#e1efe9] text-[#13473d] border border-[#b5d6c9] px-3 py-1 rounded-full text-xs font-bold'>0% Platform Fee · Direct UPI</span>
              </div>

              <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
                {renderGuestGoals()}
              </div>
            </section>

        </main>
      )}
      {activeMode === 'couple' && (
        <main className='max-w-5xl mx-auto pb-10'>
          <section className='mb-8'>
            <div className='flex justify-between items-end gap-4 mb-4 border-b border-[#dfd0be] pb-2'>
              <div>
                <h2 className='font-headline text-xl font-bold text-[#261b15] mb-1'>Dream Goals & Couple Savings</h2>
                <p className='text-[#57483f] text-sm'>Track progress toward each dream milestone and add couple savings.</p>
              </div>
              <button className='px-4 py-2 border border-[#c4b29e] rounded-full text-[#261b15] font-bold text-xs uppercase hover:bg-[#ede0d0]'>+ Add Goal</button>
            </div>
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
              {goals.map((goal) => {
                const combined = (goal.raised_amount || 0) + (goal.couple_saved || 0);
                const shagunPct = Math.min(100, ((goal.raised_amount || 0) / goal.target_amount) * 100);
                const couplePct = Math.min(100 - shagunPct, ((goal.couple_saved || 0) / goal.target_amount) * 100);
                const totalPct = Math.min(100, Math.round((combined / goal.target_amount) * 100));
                return (
                  <div key={goal.id} className={`bg-[#fcf8f2] border border-[#dfd0be] rounded-lg p-6 shadow-sm ${combined >= goal.target_amount ? 'border-[#b5d6c9] bg-[#e1efe9]' : ''}`}>
                    <div className='flex justify-between items-start gap-2'>
                      <div>
                        <span className={`inline-block ${combined >= goal.target_amount ? 'bg-[#e1efe9] text-[#13473d] border-[#b5d6c9]' : 'bg-[#f7ebe0] text-[#7d2e12] border-[#c98a6b']} px-3 py-1 rounded-full text-xs font-bold`}>{combined >= goal.target_amount ? 'Achieved' : goal.category}</span>
                        <h3 className='font-bold text-[#261b15] mb-1'>{goal.title}</h3>
                      </div>
                      <span className='bg-[#f5ebd9] text-[#8f6524] border border-[#dfd0be] px-3 py-1 rounded-full text-xs font-bold'>{totalPct}%</span>
                    </div>
                    <div className='flex justify-between items-baseline gap-2'>
                      <span className='font-bold text-[#261b15]'>₹{Math.round(combined).toLocaleString('en-IN')}</span>
                      <span className='text-xs text-[#57483f]'>Target: {formatINR(goal.target_amount)}</span>
                    </div>
                    <div className='h-2 bg-[#e4d4c0] rounded-full overflow-hidden mt-3'>
                      <div className='progress-fill-shagun h-full' style={{ width: shagunPct + '%' }}></div>
                      <div className='progress-fill-couple h-full' style={{ width: couplePct + '%' }}></div>
                    </div>
                    <div className='flex justify-between text-xs text-[#57483f] mt-2'>
                      <span>Guest Shagun: <strong className='text-[#261b15]'>{formatINR(goal.raised_amount)}</strong></span>
                      <span>Couple Saved: <strong className='text-[#261b15]'>{formatINR(goal.couple_saved)}</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className='bg-[#f5ebd9] border border-[#dfd0be] rounded-lg p-6 mt-8'>
              <h3 className='font-bold text-[#261b15] mb-3'>Savings Forecast</h3>
              <div className='flex gap-4'>
                <input type='range' min='5000' max='150000' step='1000' value={monthlySavings} onChange={(e) => setMonthlySavings(Number(e.target.value))} className='w-48' />
                <input type='number' min='5000' max='500000' value={monthlySavings} onChange={(e) => setMonthlySavings(Number(e.target.value) || 45000)} className='input-field w-32' />
              </div>
              <p className='text-[#57483f] text-sm mt-2'>Saving ₹{monthlySavings.toLocaleString('en-IN')}/mo funds every active goal.</p>
            </div>
          </section>
        </main>
      )}
      {upiModalOpen && (
          <div className='bg-[#f9f3eb] border border-[#dfd0be] rounded-lg max-w-md w-full p-6 shadow-lg max-h-[90vh] overflow-y-auto'>
            <h3 className='font-headline text-xl font-bold text-[#261b15] mb-4'>Confirm UPI Payment</h3>
            <div className='bg-[#fcf8f2] border border-[#dfd0be] rounded-lg p-4 flex items-center justify-center gap-2 text-center'>
              <span className='inline-block bg-[#f5ebd9] text-[#8f6524] border border-[#dfd0be] px-3 py-1 rounded-full text-xs font-bold'>Instant UPI Preview</span>
              <div className='text-3xl'>📱</div>
              <div>
                <strong className='text-xl'>{formatINR(pendingUpiTx?.amount)}</strong> via <span>{pendingUpiTx?.paymentMethod}</span>
              </div>
            </div>
            <div className='text-xs text-[#57483f] mt-2'>Toward {pendingUpiTx?.targetTitle}</div>
            <div className='text-xs text-[#57483f]'>UPI ID: aaravmeera.shagun@okicici</div>
            <button className='w-full mt-4 px-6 py-2.5 bg-[#b84a24] text-white rounded-full font-bold text-xs uppercase transition-colors hover:bg-[#9c3c1b]' onClick={confirmSimulatedUpi} disabled={!pendingUpiTx}>
              Confirm & Verify Payment
            </button>
            <button className='w-full mt-2 px-6 py-2.5 border border-[#c4b29e] rounded-full text-[#261b15] font-bold text-xs uppercase hover:bg-[#ede0d0]' onClick={() => setUpiModalOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {shareModalOpen && (
        <div className='fixed inset-0 bg-[#261b15]/52 flex items-center justify-center p-3 z-50'>
          <div className='bg-[#f9f3eb] border border-[#dfd0be] rounded-lg max-w-md w-full p-6 shadow-lg max-h-[90vh] overflow-y-auto'>
            <h3 className='font-headline text-xl font-bold text-[#261b15] mb-4'>Share Registry</h3>
            <div className='bg-[#fcf8f2] border border-[#dfd0be] rounded-lg p-4 flex items-center justify-center gap-2 text-center'>
              <div className='text-4xl'>🔗</div>
              <div>https://aarav-meera-registry.in</div>
            </div>
            <button className='w-full mt-4 px-6 py-2.5 border border-[#c4b29e] rounded-full text-[#261b15] font-bold text-xs uppercase hover:bg-[#ede0d0]' onClick={() => setShareModalOpen(false)}>
              Copy Link
            </button>
            <button className='w-full mt-2 px-6 py-2.5 border border-[#c4b29e] rounded-full text-[#261b15] font-bold text-xs uppercase hover:bg-[#ede0d0]' onClick={() => setShareModalOpen(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
