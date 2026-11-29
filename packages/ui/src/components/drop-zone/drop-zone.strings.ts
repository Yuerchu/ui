import { defineStrings } from "../../lib/i18n";

export const dropZoneStrings = defineStrings(
  {
    label: "把文件拖到这里，或者",
    choose: "选择文件",
    wrongType: (v: { names: string }) => `${v.names} 不是支持的格式`,
    tooLarge: (v: { names: string; max: string }) => `${v.names} 超过 ${v.max}`,
    full: (v: { names: string }) => `已经放满了，${v.names} 未添加`,
    tooMany: (v: { names: string; limit: number }) => `只能放 ${v.limit} 个，${v.names} 未添加`,
    separator: "；",
  },
  {
    label: "Drag files here, or",
    choose: "Choose files",
    wrongType: (v: { names: string }) => `${v.names}: file type not supported`,
    tooLarge: (v: { names: string; max: string }) => `${v.names}: larger than ${v.max}`,
    full: (v: { names: string }) => `No more files can be added; ${v.names} not used`,
    tooMany: (v: { names: string; limit: number }) => `Up to ${v.limit} ${v.limit === 1 ? "file" : "files"}; ${v.names} not used`,
    separator: "; ",
  },
);
