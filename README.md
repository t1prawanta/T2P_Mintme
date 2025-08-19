T2PRAWMe Multi-Chain Utility Dashboard

T2PRAWANTA Multi-Chain Utility Dashboard เป็นโปรเจกต์สำหรับบริหารจัดการโทเคน T2PRAWANTA บนหลายเครือข่าย (MintMe, Cronos, Polygon) ผ่านระบบ backend listener, swap engine, และ frontend UI แบบครบวงจร

---

คุณสมบัติหลัก

- รองรับหลายเครือข่าย  
  • MintMe API (RESTful)  
  • Cronos EVM (RPC + Smart Contract)  
  • Polygon PoS (RPC + Smart Contract)

- Backend Listener  
  • Node.js + ethers.js  
  • Sync ยอดโทเคนจากทุก chain  
  • Trigger mint/burn อัตโนมัติตามเงื่อนไข

- Swap Engine  
  • Burn บนเครือข่ายต้นทาง → Mint บนเครือข่ายปลายทาง  
  • รองรับทุกคู่ chain ในระบบ  
  • เชื่อมกับ smart contract ERC-20 (OpenZeppelin)

- Frontend Dashboard  
  • React + Tailwind CSS  
  • Chain Selector, Balance Viewer, Swap Form  
  • Transaction History และ Airdrop Claim

---

สถาปัตยกรรมระบบ

1. MintMe API → Backend Listener  
2. Cronos/Polygon RPC → Backend Listener  
3. Unified Token Tracker (balances, statuses)  
4. Swap Engine → Smart Contract Interaction (mint/burn)  
5. Dashboard UI (React) แสดงผลและสั่งงาน

---

เริ่มต้นใช้งาน

1. ติดตั้ง dependencies

`bash

Backend
cd backend
npm install

Frontend
cd frontend
npm install
`

2. ตั้งค่า environment

สร้างไฟล์ .env ในโฟลเดอร์ backend และ frontend

`env

backend/.env
MINTMEAPIID=your-api-id
MINTMEAPIKEY=your-api-key
PRIVATEKEY=0xYOURPRIVATE_KEY

frontend/.env
REACTAPPAPIBASEURL=https://your-backend-domain.com
`

3. Deploy Smart Contracts

ใช้ Hardhat ใน backend โฟลเดอร์

`bash
npx hardhat run scripts/deploy.js --network cronos
npx hardhat run scripts/deploy.js --network polygon
`

บันทึก address ของ contract ทั้งสองเครือข่าย แล้วอัปเดตใน chains config

4. รันระบบ

`bash

รัน backend listener
cd backend
npm run start

รัน frontend dev server
cd frontend
npm run start
`

เปิดเบราว์เซอร์ที่ http://localhost:3000 เพื่อเข้าถึง Dashboard

---

โครงสร้างโฟลเดอร์

`
/backend
  /abis
  /scripts
  /utils
  deploy.js
  listener.js

/frontend
  /src
    /components
    /pages
    /utils
  tailwind.config.js
  index.html

/.env
`

---

ตารางสรุปเครือข่าย

| เครือข่าย | RPC Endpoint                     | Contract Address  |
|-----------|----------------------------------|-------------------|
| MintMe    | https://api.mintme.com           | –                 |
| Cronos    | https://evm.cronos.org           | 0xYourCronosToken |
| Polygon   | https://polygon-rpc.com          | 0xYourPolygonToken|

---

ขยายระบบ

- เพิ่มระบบแจ้งเตือน (Telegram, Slack)  
- ผสาน Wallet-Connect / MetaMask Authentication  
- Monitor Dashboard สำหรับ Admin  

---

License

MIT License

---

© 2025 T2PRAWANTA Team. All rights reserved.
