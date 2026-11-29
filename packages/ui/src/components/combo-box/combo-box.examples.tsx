"use client";

import { useEffect, useState } from "react";
import { ListBoxItem } from "../listbox/listbox";
import { ComboBox } from "./combo-box";

const CITIES = ["北京", "上海", "广州", "深圳", "杭州", "成都", "重庆", "南京", "武汉", "西安", "苏州", "天津"];

/**
 * 输入筛选：按“包含”匹配，输入“州”可筛出广州、杭州、苏州；输入法组字过程中暂不触发筛选。
 */
export function Basic() {
  return (
    <ComboBox label="所在城市" placeholder="输入城市名称" defaultItems={CITIES.map((name) => ({ id: name, name }))}>
      {(city) => <ListBoxItem>{city.name}</ListBoxItem>}
    </ComboBox>
  );
}

const DOCTORS = [
  { id: "shen", name: "沈文涛", title: "呼吸内科 · 主任医师" },
  { id: "xu", name: "许敏华", title: "消化内科 · 副主任医师" },
  { id: "gu", name: "顾志远", title: "骨科 · 主治医师" },
];

/**
 * 选项带辅助说明，使用 `textValue` 指定仅按医师姓名参与筛选。
 */
export function Members() {
  return (
    <ComboBox label="接诊医师" defaultItems={DOCTORS} menuTrigger="focus">
      {(m) => (
        <ListBoxItem textValue={m.name} description={m.title}>
          {m.name}
        </ListBoxItem>
      )}
    </ComboBox>
  );
}

/**
 * 开启 `allowsCustomValue` 后，允许在预设的寄件物品外直接输入自定义名称。
 */
export function CustomValue() {
  return (
    <ComboBox label="托寄物品" allowsCustomValue description="可直接选择常见分类，也可输入其他物品名称。">
      <ListBoxItem id="documents">文件证件</ListBoxItem>
      <ListBoxItem id="electronics">数码产品</ListBoxItem>
      <ListBoxItem id="daily">日用百货</ListBoxItem>
    </ComboBox>
  );
}

/**
 * 三种控件尺寸对比。
 */
export function Sizes() {
  return (
    <>
      <ComboBox size="sm" label="寄件时效（小）">
        <ListBoxItem>标准快递</ListBoxItem>
      </ComboBox>
      <ComboBox size="md" label="寄件时效（中）">
        <ListBoxItem>次晨达</ListBoxItem>
      </ComboBox>
      <ComboBox size="lg" label="寄件时效（大）">
        <ListBoxItem>冷链专送</ListBoxItem>
      </ComboBox>
    </>
  );
}

/**
 * 开启 `isClearable` 后，输入框有值时右侧出现清除按钮。
 */
export function Clearable() {
  return (
    <ComboBox label="城市" isClearable defaultSelectedKey="杭州" defaultItems={CITIES.map((c) => ({ id: c }))}>
      {(item) => <ListBoxItem>{item.id}</ListBoxItem>}
    </ComboBox>
  );
}

const DOCTORS_POOL = ["林立群", "林青", "陈志强", "周敏", "郑文博", "许海燕", "张静怡", "赵建军", "吴晓峰", "刘芳"];

/**
 * 异步远程搜索：受控管理 `inputValue` 与 `items`，模拟 600ms 检索请求期间显示加载状态。
 */
export function AsyncSearch() {
  const [text, setText] = useState("");
  const [items, setItems] = useState<{ id: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    if (!text) {
      setItems([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const timer = setTimeout(() => {
      setItems(DOCTORS_POOL.filter((p) => p.includes(text)).map((id) => ({ id })));
      setIsLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [text]);
  return (
    <ComboBox label="预约医生" placeholder="输入姓名搜索" inputValue={text} onInputChange={setText} items={items} isLoading={isLoading} isClearable>
      {(item) => <ListBoxItem>{item.id}</ListBoxItem>}
    </ComboBox>
  );
}

const DEVICES = Array.from({ length: 120 }, (_, i) => `光学检测仪-${String(i + 1).padStart(3, "0")}`);

/**
 * 分页加载更多：每次加载 20 台实验室设备，滚动至列表底部自动请求下一页；传入 `onLoadMore` 后过滤由服务端处理。
 */
export function LoadMore() {
  const [text, setText] = useState("");
  const [items, setItems] = useState<{ id: string }[]>([]);
  const [isLoadingMore, setLoadingMore] = useState(false);
  const matching = DEVICES.filter((r) => r.includes(text.trim()));
  // 输入关键字变化时从第一页重新加载
  useEffect(() => {
    const timer = setTimeout(() => setItems(matching.slice(0, 20).map((id) => ({ id }))), 300);
    return () => clearTimeout(timer);
  }, [text]);
  const loadMore = () => {
    if (isLoadingMore || items.length >= matching.length) return;
    setLoadingMore(true);
    setTimeout(() => {
      setItems((list) => [...list, ...matching.slice(list.length, list.length + 20).map((id) => ({ id }))]);
      setLoadingMore(false);
    }, 500);
  };
  return (
    <ComboBox label="借用设备" placeholder="输入设备名称" inputValue={text} onInputChange={setText} items={items} onLoadMore={loadMore} isLoadingMore={isLoadingMore}>
      {(item) => <ListBoxItem>{item.id}</ListBoxItem>}
    </ComboBox>
  );
}
