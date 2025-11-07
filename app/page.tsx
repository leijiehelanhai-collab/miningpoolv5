// 文件名: app/page.tsx (V6.1 - 宇宙最终修复版)
'use client'; 

// --- 🚀 1. 导入所有“大神”工具 ---
import { useState, useEffect } from 'react';
import { parseEther, formatEther, type TransactionReceipt } from 'viem'; 
import { 
    useAccount, 
    useBalance,
    useReadContract,
    useWriteContract,
    useWaitForTransactionReceipt
} from 'wagmi';
import { useWeb3Modal } from '@web3modal/wagmi/react';

// --- 🚀 2. 导入你的“V2.0 新版” ABI ---
import MiningPoolABI from './MiningPool_ABI.json';

// --- 🚀 3. ❗❗ 填入你的“终极钥匙” ❗❗ ---
// ❗❗ (关键!) 粘贴你“V2.0 版”的合约地址！ ❗❗
const MINING_POOL_ADDRESS = '0x4F5934728ba89f3b1a6814d6ABF745492f56adc7';
// (代币地址保持不变)
const REWARD_TOKEN_ADDRESS = '0x4eac632eA3A16B8e5315e7027ec5dbA62f4D42f6';
const BNB_TESTNET_ID = 97;


export default function Home() {
  
  // --- 4. Hydration 解决方案 (保留) ---
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => { setIsMounted(true); }, []);

  // --- 5. Wagmi Hooks (保留) ---
  const { address, isConnected, chain } = useAccount();
  const { open } = useWeb3Modal();
  const [stakeAmount, setStakeAmount] = useState('');
  const [recentHash, setRecentHash] = useState<`0x${string}` | undefined>();
  const { writeContract, isPending, error: writeError } = useWriteContract();

  // --- 6. "读"合约：读取“已质押” (保留) ---
  const { data: stakedBalance, refetch: refetchStakedBalance } = useReadContract({
    address: MINING_POOL_ADDRESS, abi: MiningPoolABI,
    functionName: 'stakingBalance', args: [address], chainId: BNB_TESTNET_ID,
  });

  // --- 7. "读"余额：读取“已领取的”奖励 (你钱包里的) (保留) ---
  const { data: rewardTokenBalance, refetch: refetchRewardBalance } = useBalance({
    address: address, token: REWARD_TOKEN_ADDRESS, chainId: BNB_TESTNET_ID,
  });

  // --- 🚀 V6.0 (保留): “实时”读取“未领取的”奖励！ ---
  const { data: pendingRewards, refetch: refetchPendingRewards } = useReadContract({
    address: MINING_POOL_ADDRESS, abi: MiningPoolABI,
    functionName: 'getPendingRewards', args: [address], chainId: BNB_TESTNET_ID,
    query: {
        enabled: !!address, 
        refetchInterval: 1000, // (每 5 秒“跳动”一次)
    }
  });

  // --- 8. “写”合约 (保留全部) ---
  const handleStake = async () => { /* ... (V4.4 的代码, 保持不变) ... */ 
    if (!stakeAmount || parseFloat(stakeAmount) <= 0) {
      alert('请输入一个有效的质押数量');
      return;
    }
    const amountInWei = parseEther(stakeAmount as `${number}`);
    writeContract({
      address: MINING_POOL_ADDRESS, abi: MiningPoolABI, functionName: 'stake',
      value: amountInWei, chainId: BNB_TESTNET_ID,
    }, { onSuccess: setRecentHash, onError: (e) => alert(e.message) });
  };
  const handleClaim = () => { /* ... (V4.4 的代码, 保持不变) ... */ 
    writeContract({
      address: MINING_POOL_ADDRESS, abi: MiningPoolABI, functionName: 'claimReward',
      chainId: BNB_TESTNET_ID,
    }, { onSuccess: setRecentHash, onError: (e) => alert(e.message) });
  };
  const handleUnstake = () => { /* ... (V4.4 的代码, 保持不变) ... */ 
    if (typeof stakedBalance !== 'bigint' || stakedBalance === BigInt(0)) {
      alert('你没有已质押的 tBNB 可以赎回！');
      return;
    }
    writeContract({
      address: MINING_POOL_ADDRESS, abi: MiningPoolABI, functionName: 'unstake',
      args: [stakedBalance], chainId: BNB_TESTNET_ID,
    }, { onSuccess: setRecentHash, onError: (e) => alert(e.message) });
  };

  // --- 🚀 V6.1 (终极修复 1) “幽灵”变量回归！ ---
  // (修复 "找不到名称 isSuccess, isError..." 错误)
  const { data: receipt, isSuccess, isError, error: txError } = useWaitForTransactionReceipt({ 
    hash: recentHash,
  });

  // --- 🚀 V6.1 (终极修复 2) “反应堆” (useEffect) ---
  // (这个 useEffect *现在* 100% 能工作了!)
  useEffect(() => {
    if (isSuccess) {
      console.log('交易已上链!', receipt);
      alert('交易成功!');
      refetchStakedBalance(); 
      refetchRewardBalance();
      refetchPendingRewards(); // 👈 (新!) 立即刷新“未领取”的 (让它归零!)
      setStakeAmount(''); 
      setRecentHash(undefined); 
    }
    if (isError) {
      console.error('交易上链失败', txError);
      alert('交易失败: ' + txError?.message);
      setRecentHash(undefined); 
    }
  }, [isSuccess, isError, receipt, txError, refetchStakedBalance, refetchRewardBalance, refetchPendingRewards]); 


  if (!isMounted) return null; 

  // --- 🚀 V6.1 (终极修复 3) “按钮样式” ---
  // (把它移到 'Home' 内部, 'return' 之前, 修复所有 JSX 语法错误!)
  const buttonStyle: React.CSSProperties = {
    fontSize: '16px', 
    padding: '10px 20px', 
    cursor: 'pointer', 
    color: 'white', 
    border: 'none', 
    borderRadius: '8px',
    marginLeft: '10px'
  };

  // --- 11. "终极 V6.1" 的 UI 界面 ---
  return (
    <main style={{ padding: '50px', maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
      <h1>V6.1 - “第二版本” DApp</h1>
      <hr style={{ margin: '30px 0' }} />

      <button 
        onClick={() => open()}
        style={{ fontSize: '20px', padding: '10px 20px', cursor: 'pointer', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '10px'}}
      >
        {isConnected ? `已连接 (${chain?.name})` : "连接我的钱包"}
      </button>

      {isConnected && (
        <div style={{ marginTop: '30px' }}>
          {chain?.id !== BNB_TESTNET_ID ? (
            <div style={{ padding: '20px', backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '10px' }}>
                <h2 style={{ color: '#D97706' }}>❌ 网络错误！</h2>
                <p>这个“挖矿合约”只部署在 **BNB 测试网** 上。</p>
                <p>请点击上面的“连接”按钮，把你的钱包**切换到 'BNB Smart Chain Testnet'**！</p>
            </div>
          ) : (
            <div style={{ border: '1.5px solid #ccc', padding: '20px', borderRadius: '10px' }}>
              <h2>✅ 挖矿控制台 (BNB 测试网)</h2>
              <p><strong>你的钱包:</strong> {address}</p>
              
              <div style={{ backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px', border: '1px solid #eee' }}>
                {/* --- 🚀 V6.1 (终极修复 4) “类型安全” --- */}
                <p>你已质押: <strong>{typeof stakedBalance === 'bigint' ? formatEther(stakedBalance).slice(0, 8) : '0'} tBNB</strong></p>
                
                <p style={{ color: '#10B981', fontWeight: 'bold', fontSize: '1.1em', marginTop: '10px' }}>
                  “实时”未领利息: 
                  <strong>
                    {/* (这个数字会每 5 秒自动“跳动”!) */}
                    {typeof pendingRewards === 'bigint' ? formatEther(pendingRewards).slice(0, 8) : '0'}
                  </strong> MRTS
                </p>
                <p style={{ color: '#666', fontSize: '0.9em', marginTop: '5px' }}>
                  (矿池总的数量: {rewardTokenBalance ? rewardTokenBalance.formatted.slice(0, 8) : '0'} MRTS)
                </p>
              </div>

              {/* --- 质押操作 (保留) --- */}
              <div style={{ margin: '20px 0' }}>
                <h3 style={{ margin: '0 0 10px 0' }}>质押 (Stake)</h3>
                <input 
                  type="text" 
                  value={stakeAmount}
                  onChange={(e) => setStakeAmount(e.target.value)}
                  placeholder="例如: 0.01 tBNB"
                  style={{ padding: '10px', fontSize: '16px', width: '200px' }}
                />
                <button 
                  onClick={handleStake}
                  disabled={isPending} 
                  style={{ ...buttonStyle, backgroundColor: '#10B981' }}
                >
                  {isPending ? '处理中...' : '质押 tBNB'}
                </button>
              </div>

              {/* --- 领取操作 (保留) --- */}
              <div style={{ margin: '20px 0' }}>
                <h3 style={{ margin: '0 0 10px 0' }}>领取 (Claim)</h3>
                <button 
                  onClick={handleClaim}
                  disabled={isPending}
                  style={{ ...buttonStyle, backgroundColor: '#EF4444' }}
                >
                  {isPending ? '处理中...' : '领取我的 MRT'}
                </button>
              </div>
              
              {/* --- 赎回操作 (保留) --- */}
              <div style={{ margin: '20px 0', borderTop: '1px dashed #ccc', paddingTop: '20px' }}>
                <h3 style={{ margin: '0 0 10px 0' }}>赎回 (Unstake)</h3>
                <button 
                  onClick={handleUnstake}
                  disabled={isPending || typeof stakedBalance !== 'bigint' || stakedBalance === BigInt(0)}
                  style={{ ...buttonStyle, backgroundColor: '#0EA5E9' }}
                >
                  {isPending ? '处理中...' : '赎回全部 tBNB'}
                </button>
              </div>
              
              {recentHash && <p>交易已发送: <a href={`https://testnet.bscscan.com/tx/${recentHash}`} target="_blank" rel="noreferrer" style={{color: '#0070f3'}}>在 BscScan 上查看</a></p>}
              {writeError && <p style={{color: 'red'}}>错误: {writeError.message.slice(0, 50)}...</p>}
            </div>
          )}
        </div>
      )}
    </main>
  );
}