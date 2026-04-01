require 'json'

package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |s|
  s.name         = "react-native-device-secure-info"
  s.version      = package['version']
  s.summary      = package['description']
  s.homepage     = package['repository']['url']
  s.license      = package['license']
  s.authors      = package['author']
  s.platforms    = { ios: '13.4' }
  s.source       = { git: package['repository']['url'], tag: s.version.to_s }

  # 源文件路径
  s.source_files = "ios/**/*.{h,m,mm,swift}"

  # 如果新架构启用，安装 codegen 相关依赖
  install_modules_dependencies(s)
end
