/** UI strings can be migrated to these stable keys. Chinese is the shipped UI. */
export const localeMessages={
 'zh-CN':{'run.idle':'准备就绪','run.running':'正在执行','run.paused':'已暂停','run.completed':'运行完成','run.stopped':'已停止','run.error':'执行异常'},
 'en-US':{'run.idle':'Ready','run.running':'Running','run.paused':'Paused','run.completed':'Completed','run.stopped':'Stopped','run.error':'Execution error'},
} as const;
export function t(key:keyof typeof localeMessages['zh-CN'],locale:keyof typeof localeMessages='zh-CN'){return localeMessages[locale][key];}
