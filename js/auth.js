/*
 * Đăng nhập đơn giản lưu trên trình duyệt (localStorage).
 * Mật khẩu được băm SHA-256 kèm salt, không lưu dạng thô.
 * Lưu ý: đây là bản thử nghiệm, chưa đồng bộ giữa các máy.
 */
(function (root) {
  var USERS_KEY = 'aghl_users';
  var SESSION_KEY = 'aghl_session';

  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

  function randomSalt() {
    var a = new Uint8Array(16);
    (root.crypto || {}).getRandomValues ? root.crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }

  function hash(password, salt) {
    var text = salt + ':' + password;
    if (root.crypto && root.crypto.subtle) {
      return root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      });
    }
    // Dự phòng khi trình duyệt không hỗ trợ crypto.subtle (hiếm)
    var h = 5381;
    for (var i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
    return Promise.resolve('djb2-' + (h >>> 0).toString(16));
  }

  var Auth = {
    register: function (display, username, password) {
      var users = load(USERS_KEY, {});
      var key = username.trim().toLowerCase();
      if (!/^[a-z0-9_.]{3,30}$/.test(key)) return Promise.reject(new Error('Tên đăng nhập chỉ gồm 3–30 ký tự: chữ không dấu, số, _ hoặc .'));
      if (password.length < 6) return Promise.reject(new Error('Mật khẩu cần ít nhất 6 ký tự.'));
      if (users[key]) return Promise.reject(new Error('Tên đăng nhập đã tồn tại.'));
      var salt = randomSalt();
      return hash(password, salt).then(function (h) {
        users[key] = { display: display.trim() || key, salt: salt, hash: h, data: {} };
        save(USERS_KEY, users);
        save(SESSION_KEY, key);
        return Auth.current();
      });
    },
    login: function (username, password) {
      var users = load(USERS_KEY, {});
      var key = username.trim().toLowerCase();
      var u = users[key];
      if (!u) return Promise.reject(new Error('Sai tên đăng nhập hoặc mật khẩu.'));
      return hash(password, u.salt).then(function (h) {
        if (h !== u.hash) throw new Error('Sai tên đăng nhập hoặc mật khẩu.');
        save(SESSION_KEY, key);
        return Auth.current();
      });
    },
    logout: function () { localStorage.removeItem(SESSION_KEY); },
    current: function () {
      var key = load(SESSION_KEY, null);
      var users = load(USERS_KEY, {});
      if (!key || !users[key]) return null;
      return { username: key, display: users[key].display };
    },
    // Dữ liệu riêng của người dùng (hồ sơ sức khỏe, lựa chọn gần nhất...)
    getData: function (field) {
      var cur = Auth.current(); if (!cur) return null;
      var users = load(USERS_KEY, {});
      return (users[cur.username].data || {})[field] || null;
    },
    setData: function (field, value) {
      var cur = Auth.current(); if (!cur) return;
      var users = load(USERS_KEY, {});
      users[cur.username].data = users[cur.username].data || {};
      users[cur.username].data[field] = value;
      save(USERS_KEY, users);
    }
  };

  root.Auth = Auth;
})(this);
