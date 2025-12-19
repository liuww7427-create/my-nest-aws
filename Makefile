.PHONY: build-NestFunction

build-NestFunction:
	# 安装所有依赖（包括 devDependencies）用于编译
	npm ci
	# 生成 Prisma Client
	npx prisma generate
	# 编译 TypeScript
	npm run build
	# 复制编译后的代码
	cp -r dist $(ARTIFACTS_DIR)/
	# 复制视图和静态资源
	cp -r views $(ARTIFACTS_DIR)/
	cp -r public $(ARTIFACTS_DIR)/
	# 复制 Prisma 生成的客户端
	cp -r generated $(ARTIFACTS_DIR)/
	# 复制 prisma 目录（用于 postinstall）
	cp -r prisma $(ARTIFACTS_DIR)/
	cp prisma.config.ts $(ARTIFACTS_DIR)/
	# 复制 package.json 和 package-lock.json
	cp package.json $(ARTIFACTS_DIR)/
	cp package-lock.json $(ARTIFACTS_DIR)/
	# 在目标目录只安装生产依赖（跳过 postinstall 因为已经有 generated）
	cd $(ARTIFACTS_DIR) && npm ci --omit=dev --ignore-scripts
