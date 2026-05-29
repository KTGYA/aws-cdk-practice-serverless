## AWS CDKを使ってServerless構成を作ってみた。（練習）

## 構成
ユーザ → API Gateway → Lambda → DynamoDB

 - **API Gateway**: ユーザの入り口、Lambdaの操作振り分け
 - **Lambda**: 操作(Create / Read / Update / Delete)ごとに個別の関数を作成
 - **DynamoDB**: データベース

## セットアップ
```bash
# 依存関係のインストール
npm install

# CloudFormation テンプレート生成
npx cdk synth

# AWS環境へのデプロイ
npx cdk deploy

# スタックの削除
npx cdk destroy
```

## セキュリティ対策（Githubへの公開に不安があったため生成ＡＩと壁打ち。※生成ＡＩの正確さを判断できていないため、参考程度。）
- .gitignore：Githubにpushしないファイルを選択
- gitleaks：push前にローカルで機密情報が公開される状態じゃないかを確認。
- Dependabot：脆弱性の検知。
- Github Actionsでgitleaksワークフロー追加：公開時に再度gitleaksで機密情報の公開状況を確認してくれる。
- Private Repository：まず限定公開。問題ないかを確認したうえでPublic設定に変更。

## プロジェクト構成（構成をＡＩに記述してもらった。）
```
.
├── bin/                      # CDK エントリーポイント
├── lib/
│   ├── aws-cdk-practice2-stack.ts  # スタック定義
│   └── lambdas/              # Lambda 関数実装
│       ├── create.ts
│       ├── delete.ts
│       ├── get-all.ts
│       ├── get-one.ts
│       └── update.ts
├── test/                     # Jest テスト
├── .github/
│   ├── workflows/
│   │   └── gitleaks.yml      # CI: シークレットスキャン
│   └── dependabot.yml        # 依存関係自動更新設定
├── .husky/
│   └── pre-commit            # ローカル: gitleaks 自動実行
├── .gitleaks.toml            # gitleaks 設定
└── cdk.json                  # CDK 設定
```
## 感想
初めてのCDK。わからないところが多くあって調べながら進めた。コードでインフラを初めて作ったが、
deployしたときはすごいと思った。一気にリソースが作成されるので、作成時の費用も抑えられそう。

GitHubへの公開。これもかなり手こずった。特にセキュリティ面。
調べながら進めたが、もっと理解を深めて使いこなせる必要あり。
