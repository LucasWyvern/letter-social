const STORAGE_KEY = 'interstellar_news_lab5_db_v1';

const DEFAULT_USERS = [
  {
    id: 'u-1',
    name: 'Long Nhật',
    handle: '@lucaswyvern',
    email: 'longnhat@gmail.com',
    password: '123456',
    role: 'Công nghệ & Khám phá không gian',
    bio: 'Chia sẻ tin nóng công nghệ, AI và các sự kiện thời gian thực trên Interstellar.',
    location: 'TP. Hồ Chí Minh',
    avatarColor: '#2563EB',
    verified: true,
    createdAt: '2026-12-01',
  },
];

let memoryFallbackDb = {
  users: [...DEFAULT_USERS],
  sessionEmail: null,
  otpRecords: {},
};

function readDb() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        writeDb(memoryFallbackDb);
        return memoryFallbackDb;
      }
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users)) {
        memoryFallbackDb = {
          users: parsed.users,
          sessionEmail: parsed.sessionEmail || null,
          otpRecords: parsed.otpRecords || {},
        };
        return memoryFallbackDb;
      }
    }
  } catch {
    // Fallback to in-memory store when storage is unavailable
  }
  return memoryFallbackDb;
}

function writeDb(nextDb) {
  memoryFallbackDb = nextDb;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDb));
    }
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function isValidGmail(email) {
  return /^[^\s@]+@gmail\.com$/i.test(String(email || '').trim());
}

function sanitizeHandle(name, existingUsers) {
  const baseSlug = String(name || 'member')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 14) || 'member';

  let candidate = `@${baseSlug}`;
  let suffix = 1;
  while (existingUsers.some((u) => u.handle === candidate)) {
    candidate = `@${baseSlug}${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export function getAllDatabaseUsers() {
  return readDb().users;
}

export function getCurrentSessionUser() {
  const db = readDb();
  if (!db.sessionEmail) return null;
  return (
    db.users.find(
      (u) => u.email.toLowerCase() === db.sessionEmail.toLowerCase(),
    ) || null
  );
}

export function logoutUserSession() {
  const db = readDb();
  writeDb({ ...db, sessionEmail: null });
}

export function sendGmailOtpCode({ email, purpose }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!isValidGmail(normalizedEmail)) {
    return {
      ok: false,
      error: 'Vui lòng nhập địa chỉ Gmail hợp lệ (ví dụ: ten@gmail.com).',
    };
  }

  const db = readDb();
  const existing = db.users.find(
    (u) => u.email.toLowerCase() === normalizedEmail,
  );

  if (purpose === 'register' && existing) {
    return {
      ok: false,
      error: 'Gmail này đã được đăng ký. Vui lòng đăng nhập hoặc dùng Gmail khác.',
    };
  }

  if (purpose === 'reset' && !existing) {
    return {
      ok: false,
      error: 'Không tìm thấy tài khoản nào sử dụng Gmail này trong hệ thống.',
    };
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = Date.now() + 5 * 60 * 1000;

  const nextDb = {
    ...db,
    otpRecords: {
      ...db.otpRecords,
      [normalizedEmail]: { code, purpose, expiresAt },
    },
  };
  writeDb(nextDb);

  return {
    ok: true,
    code,
    email: normalizedEmail,
    expiresInMinutes: 5,
  };
}

export function registerAccountWithGmail({ name, email, password, otpCode }) {
  const trimmedName = String(name || '').trim();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');
  const trimmedCode = String(otpCode || '').trim();

  if (!trimmedName) {
    return { ok: false, error: 'Vui lòng nhập họ tên hiển thị.' };
  }
  if (!isValidGmail(normalizedEmail)) {
    return { ok: false, error: 'Tài khoản đăng ký phải là địa chỉ @gmail.com.' };
  }
  if (rawPassword.length < 6) {
    return { ok: false, error: 'Mật khẩu phải có ít nhất 6 ký tự.' };
  }

  const db = readDb();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, error: 'Gmail này đã tồn tại trong cơ sở dữ liệu.' };
  }

  const record = db.otpRecords?.[normalizedEmail];
  if (!record || record.purpose !== 'register') {
    return {
      ok: false,
      error: 'Vui lòng nhấn "Gửi mã xác nhận" về Gmail trước khi đăng ký.',
    };
  }
  if (Date.now() > record.expiresAt) {
    return {
      ok: false,
      error: 'Mã xác nhận đã hết hạn. Vui lòng gửi lại mã mới.',
    };
  }
  if (record.code !== trimmedCode) {
    return { ok: false, error: 'Mã xác nhận Gmail không chính xác.' };
  }

  const newUser = {
    id: `u-${Date.now()}`,
    name: trimmedName,
    handle: sanitizeHandle(trimmedName, db.users),
    email: normalizedEmail,
    password: rawPassword,
    role: 'Thành viên mới',
    bio: 'Thành viên cập nhật tin tức nhanh tại Interstellar News.',
    location: 'Việt Nam',
    avatarColor: '#2563EB',
    verified: true,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  const nextOtpRecords = { ...db.otpRecords };
  delete nextOtpRecords[normalizedEmail];

  const nextDb = {
    users: [...db.users, newUser],
    sessionEmail: newUser.email,
    otpRecords: nextOtpRecords,
  };
  writeDb(nextDb);

  return { ok: true, user: newUser };
}

export function loginWithGmailAccount({ email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (!normalizedEmail || !rawPassword) {
    return {
      ok: false,
      error: 'Vui lòng nhập đầy đủ Gmail và mật khẩu.',
    };
  }

  const db = readDb();
  const matched = db.users.find(
    (u) => u.email.toLowerCase() === normalizedEmail,
  );

  if (!matched || matched.password !== rawPassword) {
    return {
      ok: false,
      error: 'Sai tài khoản Gmail hoặc mật khẩu. Vui lòng kiểm tra lại.',
    };
  }

  writeDb({ ...db, sessionEmail: matched.email });
  return { ok: true, user: matched };
}

export function resetPasswordWithGmail({ email, otpCode, newPassword }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const trimmedCode = String(otpCode || '').trim();
  const rawPassword = String(newPassword || '');

  if (!isValidGmail(normalizedEmail)) {
    return { ok: false, error: 'Vui lòng nhập địa chỉ Gmail hợp lệ.' };
  }
  if (rawPassword.length < 6) {
    return { ok: false, error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' };
  }

  const db = readDb();
  const targetUser = db.users.find(
    (u) => u.email.toLowerCase() === normalizedEmail,
  );
  if (!targetUser) {
    return { ok: false, error: 'Không tìm thấy tài khoản Gmail này.' };
  }

  const record = db.otpRecords?.[normalizedEmail];
  if (!record || record.purpose !== 'reset') {
    return {
      ok: false,
      error: 'Vui lòng nhấn "Gửi mã xác nhận" về Gmail trước khi đặt lại mật khẩu.',
    };
  }
  if (Date.now() > record.expiresAt) {
    return { ok: false, error: 'Mã xác nhận đã hết hạn. Vui lòng gửi lại.' };
  }
  if (record.code !== trimmedCode) {
    return { ok: false, error: 'Mã xác nhận Gmail không đúng.' };
  }

  const nextOtpRecords = { ...db.otpRecords };
  delete nextOtpRecords[normalizedEmail];

  const nextUsers = db.users.map((u) =>
    u.email.toLowerCase() === normalizedEmail
      ? { ...u, password: rawPassword }
      : u,
  );

  writeDb({
    ...db,
    users: nextUsers,
    otpRecords: nextOtpRecords,
  });

  return { ok: true };
}

export function updateUserProfileInDb(email, updatedFields) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const db = readDb();

  let updatedUser = null;
  const nextUsers = db.users.map((u) => {
    if (u.email.toLowerCase() !== normalizedEmail) return u;
    updatedUser = { ...u, ...updatedFields };
    return updatedUser;
  });

  if (!updatedUser) return null;
  writeDb({ ...db, users: nextUsers });
  return updatedUser;
}
