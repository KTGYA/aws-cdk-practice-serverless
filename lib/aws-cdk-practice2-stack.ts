import { IResource, LambdaIntegration, MockIntegration, PassthroughBehavior, RestApi } from "aws-cdk-lib/aws-apigateway";
import { AttributeType, Table } from "aws-cdk-lib/aws-dynamodb";
import { Runtime } from "aws-cdk-lib/aws-lambda";
import { App, Stack, RemovalPolicy } from "aws-cdk-lib";
import { NodejsFunction, NodejsFunctionProps } from "aws-cdk-lib/aws-lambda-nodejs";
import { join } from "path";

export class ApiLambdaCrudDynamoDBStack extends Stack {
    constructor(app: App, id: string) {
        super(app, id);

        const dynamoTable = new Table(this, "items", {
            partitionKey: {
                name: "itemId",
                type: AttributeType.STRING,
            },
            tableName: "items",
            removalPolicy: RemovalPolicy.DESTROY,
        });

        const nodeJSFunctionProps: NodejsFunctionProps = {
            bundling: {
                externalModules: [
                    "@aws-sdk",
                ],
            },
            depsLockFilePath: join(__dirname, "lambdas", "package-lock.json"),
            environment: {
                PRIMARY_KEY: "itemId",
                TABLE_NAME: dynamoTable.tableName,
            },
            runtime: Runtime.NODEJS_20_X,
        }

        const getOneLambda = new NodejsFunction(this, "getOneItemFunction", {
            entry: join(__dirname, "lambdas", "get-one.ts"),
            ...nodeJSFunctionProps,
        })

        const getAllLambda = new NodejsFunction(this, "getAllItemFunction", {
            entry: join(__dirname, "lambdas", "get-all.ts"),
            ...nodeJSFunctionProps,
        })

        const createOneLambda = new NodejsFunction(this, "getCreateItemFunction", {
            entry: join(__dirname, "lambdas", "create.ts"),
            ...nodeJSFunctionProps,
        })

        const updateOneLambda = new NodejsFunction(this, "updateOneItemFunction", {
            entry: join(__dirname, "lambdas", "update.ts"),
            ...nodeJSFunctionProps,
        })

        const deleteOneLambda = new NodejsFunction(this, "deleteOneItemFunction", {
            entry: join(__dirname, "lambdas", "delete.ts"),
            ...nodeJSFunctionProps,
        });

        // Grant the Lambda function read access to the DynammoDB table
        dynamoTable.grantReadWriteData(getAllLambda);
        dynamoTable.grantReadWriteData(getOneLambda);
        dynamoTable.grantReadWriteData(createOneLambda);
        dynamoTable.grantReadWriteData(updateOneLambda);
        dynamoTable.grantReadWriteData(deleteOneLambda);

        // Integrate the Lambda functions with the API Gateway resource
        const getAllIntegration = new LambdaIntegration(getAllLambda);
        const getOneIntegration = new LambdaIntegration(getOneLambda);
        const createOneIntegration = new LambdaIntegration(createOneLambda);
        const updateOneIntegration = new LambdaIntegration(updateOneLambda);
        const deleteOneIntegration = new LambdaIntegration(deleteOneLambda);

        // Create an API Gateway resource for each of the CRUD operations
        const api = new RestApi(this, "itemApi", {
            restApiName: "Items Service",
        });

        const items = api.root.addResource("items");
        items.addMethod("GET", getAllIntegration);
        items.addMethod("POST", createOneIntegration);
        addCorsOptions(items);

        const singleItem = items.addResource("{id}");
        singleItem.addMethod("GET", getOneIntegration);
        singleItem.addMethod("PATCH", updateOneIntegration);
        singleItem.addMethod("DELETE", deleteOneIntegration);
        addCorsOptions(singleItem);
    }
} 

export function addCorsOptions(apiResource: IResource){
    apiResource.addMethod("OPTIONS", new MockIntegration({
        integrationResponses:[{
            statusCode: "200",
            responseParameters:{
                "method.response.header.Access-Control-Allow-Headers": "' Content-Type, X-Amz-Date, X-Api-Key, X-Amz-Security-Token, X-Amz-User-Agent'",
                "method.response.header.Access-Control-Allow-Origin": "'*'",
                "method.response.header.Access-Control-Allow-Credentials" :"'false'",
                "method.response.header.Access-Control-Allow-Methods": "'OPTIONS,GET,PUT,POST,DELETE'",
            },
        }],
        
        passthroughBehavior: PassthroughBehavior.NEVER,
        requestTemplates: {
            "application/json": "{\"statusCode\": 200}"
        },
    }),{
        methodResponses: [{
            statusCode: "200",
            responseParameters: {
                "method.response.header.Access-Control-Allow-Headers": true,
                "method.response.header.Access-Control-Allow-Origin": true,
                "method.response.header.Access-Control-Allow-Credentials": true,
                "method.response.header.Access-Control-Allow-Methods": true,
            },
        }]
    })
}

const app = new App();
new ApiLambdaCrudDynamoDBStack(app, "ApiLambdaCrudDynamoDBExample");
app.synth();
