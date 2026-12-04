import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';

const MAX_ORDERS = 2000;

/**
 * Простое файловое хранилище: номера заказов, история и стоп-лист.
 * На бесплатном Render диск очищается при перезапуске — подключите
 * Persistent Disk и укажите DATA_DIR, чтобы нумерация не сбрасывалась.
 */
export class Store {
  constructor(dir) {
    this.dir = dir;
    this.file = join(dir, 'state.json');
    this.state = { lastOrderNo: 100, stopList: [], orders: [] };
    try {
      mkdirSync(dir, { recursive: true });
      const saved = JSON.parse(readFileSync(this.file, 'utf8'));
      this.state = { ...this.state, ...saved };
    } catch (err) {
      if (err.code !== 'ENOENT') console.warn('[store] не удалось прочитать', this.file, err.message);
    }
  }

  save() {
    try {
      const tmp = `${this.file}.tmp`;
      writeFileSync(tmp, JSON.stringify(this.state));
      renameSync(tmp, this.file);
    } catch (err) {
      console.error('[store] не удалось сохранить', err.message);
    }
  }

  createOrder(order) {
    const no = ++this.state.lastOrderNo;
    const saved = {
      ...order,
      no,
      key: randomBytes(8).toString('hex'),
      status: 'new',
      createdAt: new Date().toISOString(),
      history: [{ status: 'new', at: new Date().toISOString() }],
    };
    this.state.orders.push(saved);
    if (this.state.orders.length > MAX_ORDERS) this.state.orders.splice(0, this.state.orders.length - MAX_ORDERS);
    this.save();
    return saved;
  }

  getOrder(no) {
    return this.state.orders.find((o) => o.no === Number(no)) || null;
  }

  attachMessage(no, chatId, messageId) {
    const order = this.getOrder(no);
    if (!order) return;
    order.adminMessage = { chatId, messageId };
    this.save();
  }

  setStatus(no, status) {
    const order = this.getOrder(no);
    if (!order) return null;
    order.status = status;
    order.history.push({ status, at: new Date().toISOString() });
    this.save();
    return order;
  }

  /** Статусы заказов, которые клиент видит в «Мои заказы» (по номеру и секретному ключу). */
  statuses(requests) {
    const result = [];
    for (const { no, key } of requests.slice(0, 20)) {
      const order = this.getOrder(no);
      if (order && typeof key === 'string' && order.key === key) {
        result.push({ no: order.no, status: order.status, updatedAt: order.history.at(-1)?.at });
      }
    }
    return result;
  }

  get stopList() {
    return this.state.stopList;
  }

  toggleStop(id) {
    const list = new Set(this.state.stopList);
    if (list.has(id)) list.delete(id);
    else list.add(id);
    this.state.stopList = [...list];
    this.save();
    return list.has(id);
  }

  todayStats(now = new Date()) {
    const day = now.toISOString().slice(0, 10);
    const today = this.state.orders.filter((o) => o.createdAt.startsWith(day) && o.status !== 'cancelled');
    return { count: today.length, sum: today.reduce((s, o) => s + o.total, 0) };
  }
}
