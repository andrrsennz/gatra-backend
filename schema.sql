-- Users table
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nip VARCHAR(20) UNIQUE NOT NULL,
  role VARCHAR(20) CHECK (role IN ('ASN', 'LAINNYA')) NOT NULL,
  pin_hash TEXT NOT NULL,
  biometric_enabled BOOLEAN DEFAULT FALSE,
  status VARCHAR(10) DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ASN Profiles
CREATE TABLE asn_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  nama VARCHAR(100),
  nik VARCHAR(20),
  asal_instansi VARCHAR(150),
  jabatan VARCHAR(100),
  golongan VARCHAR(20),
  pangkat VARCHAR(50),
  tmt_pns DATE,
  tanggal_lahir DATE,
  status_verifikasi VARCHAR(20) DEFAULT 'PENDING',
  verified_at TIMESTAMP,
  inagov_ref VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Verifiable Credentials
CREATE TABLE vcs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  vc_type VARCHAR(50),
  vc_data JSONB,
  vc_hash TEXT,
  issuer VARCHAR(100),
  status VARCHAR(20) DEFAULT 'ACTIVE',
  issued_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  file_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- VC Requests (sharing history)
CREATE TABLE vc_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  vc_id UUID REFERENCES vcs(id) ON DELETE CASCADE,
  requester_name VARCHAR(100),
  requester_org VARCHAR(150),
  requested_claims JSONB,
  status VARCHAR(20) DEFAULT 'PENDING',
  submitted_at TIMESTAMP DEFAULT NOW(),
  response_at TIMESTAMP
);

-- QR Codes
CREATE TABLE vc_qr (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  vc_id UUID REFERENCES vcs(id) ON DELETE CASCADE,
  code TEXT,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Dummy INAGOV
CREATE TABLE dummy_inagov_records (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(100),
  nip VARCHAR(20),
  asal_instansi VARCHAR(150),
  jabatan VARCHAR(100),
  golongan VARCHAR(20),
  pangkat VARCHAR(50),
  tmt_pns DATE,
  status_aktif VARCHAR(20),
  nik VARCHAR(20),
  tanggal_lahir DATE
);