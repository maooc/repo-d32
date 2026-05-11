import type { LogEntry, LogLevel } from '@/types'

const SERVICES = [
  'user-service',
  'order-service',
  'product-service',
  'payment-service',
  'auth-service',
  'notification-service',
  'search-service',
  'cache-service',
  'api-gateway',
  'config-service'
]

const SUMMARIES = [
  '请求处理成功',
  '数据库连接超时',
  '用户登录验证',
  '订单创建成功',
  '缓存命中失败',
  'API 调用异常',
  '定时任务执行',
  '配置更新通知',
  '消息队列阻塞',
  '性能指标上报'
]

const DETAILS = [
  '该操作在标准参数范围内正常执行，所有依赖项响应时间均在预期阈值内。系统资源利用率保持在正常水平，没有发现异常行为或潜在问题。建议继续监控该模块的后续表现。',
  '检测到服务响应时间超过预设阈值，可能原因包括：数据库查询优化不足、网络延迟增加、第三方服务不可用。请检查相关日志以确定根本原因。建议进行性能分析并考虑添加缓存层。',
  '请求参数验证失败，具体错误信息：缺少必要字段或字段格式不正确。请确保所有必填字段均已提供且符合预期的数据格式。详细验证错误列表已记录在下方，供调试参考。',
  '并发处理过程中检测到资源竞争情况。多个线程尝试同时访问和修改共享资源，可能导致数据不一致或性能下降。建议审查并发控制策略，考虑使用适当的同步机制。',
  '外部 API 调用返回非预期状态码。虽然已实现重试机制，但连续多次尝试均未成功。请检查外部服务的可用性和当前状态，必要时联系相关服务维护团队。'
]

function generateStackTrace(): string {
  const frames = [
    'at com.example.service.OrderService.processOrder(OrderService.java:156)',
    'at com.example.service.OrderService.createOrder(OrderService.java:89)',
    'at com.example.controller.OrderController.create(OrderController.java:45)',
    'at jdk.internal.reflect.GeneratedMethodAccessor23.invoke(Unknown Source)',
    'at java.base/jdk.internal.reflect.DelegatingMethodAccessorImpl.invoke(DelegatingMethodAccessorImpl.java:43)',
    'at java.base/java.lang.reflect.Method.invoke(Method.java:568)',
    'at org.springframework.web.method.support.InvocableHandlerMethod.doInvoke(InvocableHandlerMethod.java:205)',
    'at org.springframework.web.method.support.InvocableHandlerMethod.invokeForRequest(InvocableHandlerMethod.java:150)',
    'at org.springframework.web.servlet.mvc.method.annotation.ServletInvocableHandlerMethod.invokeAndHandle(ServletInvocableHandlerMethod.java:118)',
    'at org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerAdapter.invokeHandlerMethod(RequestMappingHandlerAdapter.java:884)',
    'at org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerAdapter.handleInternal(RequestMappingHandlerAdapter.java:797)',
    'at org.springframework.web.servlet.mvc.method.AbstractHandlerMethodAdapter.handle(AbstractHandlerMethodAdapter.java:87)',
    'at org.springframework.web.servlet.DispatcherServlet.doDispatch(DispatcherServlet.java:1081)',
    'at org.springframework.web.servlet.DispatcherServlet.doService(DispatcherServlet.java:974)',
    'at org.springframework.web.servlet.FrameworkServlet.processRequest(FrameworkServlet.java:1011)',
    'at org.springframework.web.servlet.FrameworkServlet.doPost(FrameworkServlet.java:914)',
    'at jakarta.servlet.http.HttpServlet.service(HttpServlet.java:590)',
    'at jakarta.servlet.http.HttpServlet.service(HttpServlet.java:658)',
    'at org.apache.catalina.core.ApplicationFilterChain.internalDoFilter(ApplicationFilterChain.java:205)',
    'at org.apache.catalina.core.ApplicationFilterChain.doFilter(ApplicationFilterChain.java:149)'
  ]
  const count = Math.floor(Math.random() * 10) + 15
  return frames.slice(0, count).join('\n')
}

function getRandomLevel(): LogLevel {
  const levels: LogLevel[] = ['info', 'info', 'info', 'info', 'warn', 'warn', 'error']
  return levels[Math.floor(Math.random() * levels.length)]
}

function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function generateMockLogs(count: number): LogEntry[] {
  const logs: LogEntry[] = []
  const baseTimestamp = Date.now() - count * 1000

  for (let i = 0; i < count; i++) {
    const level = getRandomLevel()
    const service = getRandomItem(SERVICES)
    const summary = getRandomItem(SUMMARIES)
    const detail = getRandomItem(DETAILS)

    const log: LogEntry = {
      id: i + 1,
      level,
      serviceName: service,
      timestamp: baseTimestamp + i * 1000,
      summary,
      detail: `[${service}] ${detail} (日志 ID: ${i + 1})`,
      ...(level === 'error' && { stackTrace: generateStackTrace() })
    }

    logs.push(log)
  }

  return logs
}
