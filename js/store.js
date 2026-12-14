/*
 * Lưu trữ cho ảnh món ăn / gia vị và công thức chia sẻ.
 *
 * - Nếu js/config.js có supabaseUrl + supabaseAnonKey: dùng Supabase (Postgres + Storage), mọi người dùng
 *   thấy chung dữ liệu. Mỗi trình duyệt được cấp 1 phiên ẩn danh (anonymous sign-in) để Row Level Security
 *   bảo đảm ai chỉ sửa/xoá được bài và ảnh của chính mình.
 * - Nếu chưa cấu hình: lưu tạm trên trình duyệt (localStorage) để dùng thử, chỉ người dùng máy này thấy.
 *
 * Mọi hàm trả về Promise. Công thức trả về có dạng:
 *   { id, title, description, baseDishId, ingredients, steps, servings, time, kcal,
 *     authorName, imageUrl, likes, likedByMe, mine, createdAt }
 */
(function (root) {
  var cfg = root.APP_CONFIG || {};
  var BUCKET = cfg.bucket || 'food-images';
  var SUPABASE_CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';

  // ---------- Nén ảnh trước khi lưu/tải lên ----------
  function compressImage(file, maxSize, quality) {
    maxSize = maxSize || 1024; quality = quality || 0.8;
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) return reject(new Error('Vui lòng chọn file ảnh (JPG, PNG, WEBP).'));
      if (file.size > 15 * 1024 * 1024) return reject(new Error('Ảnh quá lớn (tối đa 15 MB).'));
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () {
        var scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (blob) {
          if (!blob) return reject(new Error('Không đọc được ảnh.'));
          resolve({ blob: blob, dataUrl: c.toDataURL('image/jpeg', quality) });
        }, 'image/jpeg', quality);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Không đọc được ảnh.')); };
      img.src = url;
    });
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  // =====================================================================
  // Lưu trên trình duyệt (chưa cấu hình Supabase)
  // =====================================================================
  var LocalStore = (function () {
    var R_KEY = 'aghl_shared_recipes', I_KEY = 'aghl_food_images';
    function load(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
    function save(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); }
      catch (e) { throw new Error('Bộ nhớ trình duyệt đã đầy. Hãy xoá bớt ảnh/công thức cũ hoặc cấu hình Supabase để lưu trên máy chủ.'); }
    }
    function me() { var u = root.Auth && root.Auth.current(); return u ? u.username : null; }
    function view(r) {
      var user = me();
      return Object.assign({}, r, {
        likes: (r.likedBy || []).length,
        likedByMe: !!user && (r.likedBy || []).indexOf(user) >= 0,
        mine: !!user && r.authorId === user
      });
    }
    return {
      cloud: false,
      ready: function () { return Promise.resolve(); },
      listRecipes: function () { return Promise.resolve(load(R_KEY).map(view)); },
      getRecipe: function (id) {
        var r = load(R_KEY).filter(function (x) { return x.id === id; })[0];
        return Promise.resolve(r ? view(r) : null);
      },
      addRecipe: function (recipe, file) {
        var user = me();
        if (!user) return Promise.reject(new Error('Bạn cần đăng nhập.'));
        return (file ? compressImage(file, 800, 0.72) : Promise.resolve(null)).then(function (img) {
          var list = load(R_KEY);
          var r = Object.assign({}, recipe, {
            id: uid(), authorId: user, imageUrl: img ? img.dataUrl : null, likedBy: [], createdAt: new Date().toISOString()
          });
          list.unshift(r);
          save(R_KEY, list);
          return view(r);
        });
      },
      deleteRecipe: function (id) {
        var user = me();
        save(R_KEY, load(R_KEY).filter(function (r) { return !(r.id === id && r.authorId === user); }));
        return Promise.resolve();
      },
      toggleLike: function (id) {
        var user = me(); if (!user) return Promise.reject(new Error('Bạn cần đăng nhập.'));
        var list = load(R_KEY);
        list.forEach(function (r) {
          if (r.id !== id) return;
          r.likedBy = r.likedBy || [];
          var i = r.likedBy.indexOf(user);
          if (i >= 0) r.likedBy.splice(i, 1); else r.likedBy.push(user);
        });
        save(R_KEY, list);
        return this.getRecipe(id);
      },
      listImages: function (kind) {
        return Promise.resolve(load(I_KEY).filter(function (x) { return !kind || x.kind === kind; })
          .map(function (x) { return Object.assign({}, x, { mine: x.authorId === me() }); }));
      },
      addImage: function (kind, key, file) {
        var user = me(); if (!user) return Promise.reject(new Error('Bạn cần đăng nhập.'));
        return compressImage(file, 800, 0.72).then(function (img) {
          var list = load(I_KEY);
          var item = { id: uid(), kind: kind, key: key, url: img.dataUrl, authorId: user,
            authorName: (root.Auth.current() || {}).display || user, createdAt: new Date().toISOString() };
          list.unshift(item);
          save(I_KEY, list);
          return item;
        });
      },
      deleteImage: function (id) {
        var user = me();
        save(I_KEY, load(I_KEY).filter(function (x) { return !(x.id === id && x.authorId === user); }));
        return Promise.resolve();
      }
    };
  })();

  // =====================================================================
  // Supabase (dùng chung cho mọi người)
  // =====================================================================
  function SupabaseStore(url, key) {
    var client = null, userId = null, readyP = null;

    function loadLib() {
      if (root.supabase && root.supabase.createClient) return Promise.resolve(root.supabase);
      return new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = SUPABASE_CDN; s.async = true;
        s.onload = function () { resolve(root.supabase); };
        s.onerror = function () { reject(new Error('Không tải được thư viện Supabase. Kiểm tra kết nối mạng.')); };
        document.head.appendChild(s);
      });
    }

    function ready() {
      if (readyP) return readyP;
      readyP = loadLib().then(function (lib) {
        client = lib.createClient(url, key, { auth: { persistSession: true, storageKey: 'aghl_supabase_auth' } });
        return client.auth.getSession();
      }).then(function (res) {
        if (res.data && res.data.session) return res.data.session;
        // Mỗi trình duyệt có 1 phiên ẩn danh để RLS biết ai là chủ bài viết/ảnh
        return client.auth.signInAnonymously().then(function (r) {
          if (r.error) throw new Error('Supabase chưa bật đăng nhập ẩn danh (Authentication → Sign In / Providers → Anonymous). Chi tiết: ' + r.error.message);
          return r.data.session;
        });
      }).then(function (session) {
        userId = session && session.user ? session.user.id : null;
      });
      readyP.catch(function () { readyP = null; });
      return readyP;
    }

    function check(res) { if (res.error) throw new Error(res.error.message); return res.data; }
    function publicUrl(path) { return path ? client.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : null; }

    function upload(folder, file) {
      return compressImage(file, 1280, 0.82).then(function (img) {
        var path = userId + '/' + folder + '/' + uid() + '.jpg';
        return client.storage.from(BUCKET).upload(path, img.blob, { contentType: 'image/jpeg', upsert: false })
          .then(check).then(function () { return path; });
      });
    }

    var SELECT = 'id, author_id, author_name, base_dish_id, title, description, ingredients, steps, servings, time_min, kcal, image_path, created_at, recipe_likes(user_id)';

    function view(row) {
      var likes = row.recipe_likes || [];
      return {
        id: row.id, title: row.title, description: row.description || '', baseDishId: row.base_dish_id,
        ingredients: row.ingredients || [], steps: row.steps || [], servings: row.servings, time: row.time_min, kcal: row.kcal,
        authorName: row.author_name, imageUrl: publicUrl(row.image_path), imagePath: row.image_path,
        likes: likes.length, likedByMe: likes.some(function (l) { return l.user_id === userId; }),
        mine: row.author_id === userId, createdAt: row.created_at
      };
    }

    return {
      cloud: true,
      ready: ready,
      listRecipes: function () {
        return ready().then(function () {
          return client.from('shared_recipes').select(SELECT).order('created_at', { ascending: false }).limit(300);
        }).then(check).then(function (rows) { return rows.map(view); });
      },
      getRecipe: function (id) {
        return ready().then(function () {
          return client.from('shared_recipes').select(SELECT).eq('id', id).maybeSingle();
        }).then(check).then(function (row) { return row ? view(row) : null; });
      },
      addRecipe: function (r, file) {
        return ready().then(function () { return file ? upload('recipes', file) : null; }).then(function (path) {
          return client.from('shared_recipes').insert({
            author_name: r.authorName, base_dish_id: r.baseDishId, title: r.title, description: r.description,
            ingredients: r.ingredients, steps: r.steps, servings: r.servings, time_min: r.time, kcal: r.kcal, image_path: path
          }).select(SELECT).single();
        }).then(check).then(view);
      },
      deleteRecipe: function (id) {
        var self = this;
        return self.getRecipe(id).then(function (r) {
          return client.from('shared_recipes').delete().eq('id', id).then(check).then(function () {
            if (r && r.imagePath) return client.storage.from(BUCKET).remove([r.imagePath]);
          });
        });
      },
      toggleLike: function (id) {
        var self = this;
        return self.getRecipe(id).then(function (r) {
          var q = r.likedByMe
            ? client.from('recipe_likes').delete().eq('recipe_id', id).eq('user_id', userId)
            : client.from('recipe_likes').insert({ recipe_id: id });
          return q.then(check);
        }).then(function () { return self.getRecipe(id); });
      },
      listImages: function (kind) {
        return ready().then(function () {
          var q = client.from('food_images').select('id, kind, ref_key, image_path, author_id, author_name, created_at')
            .order('created_at', { ascending: false }).limit(1000);
          if (kind) q = q.eq('kind', kind);
          return q;
        }).then(check).then(function (rows) {
          return rows.map(function (x) {
            return { id: x.id, kind: x.kind, key: x.ref_key, url: publicUrl(x.image_path), path: x.image_path,
              authorName: x.author_name, mine: x.author_id === userId, createdAt: x.created_at };
          });
        });
      },
      addImage: function (kind, key, file) {
        return ready().then(function () { return upload(kind, file); }).then(function (path) {
          var name = ((root.Auth && root.Auth.current()) || {}).display || 'Ẩn danh';
          return client.from('food_images').insert({ kind: kind, ref_key: key, image_path: path, author_name: name })
            .select().single();
        }).then(check).then(function (x) {
          return { id: x.id, kind: x.kind, key: x.ref_key, url: publicUrl(x.image_path), path: x.image_path, authorName: x.author_name, mine: true, createdAt: x.created_at };
        });
      },
      deleteImage: function (id) {
        return ready().then(function () {
          return client.from('food_images').delete().eq('id', id).select('image_path');
        }).then(check).then(function (rows) {
          var paths = (rows || []).map(function (r) { return r.image_path; }).filter(Boolean);
          if (paths.length) return client.storage.from(BUCKET).remove(paths);
        });
      }
    };
  }

  root.Store = (cfg.supabaseUrl && cfg.supabaseAnonKey) ? SupabaseStore(cfg.supabaseUrl, cfg.supabaseAnonKey) : LocalStore;
  root.Store.compressImage = compressImage;
})(this);
