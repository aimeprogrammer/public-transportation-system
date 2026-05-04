content = open('client/src/components/customer/PaymentMethods.jsx').read()

# Fix the missing closing tags in PaymentMethods
old = '''                  </div>
                  <div>'''
new = '''                  </div>
                  <div>'''
content = content.replace(old, new)

with open('client/src/components/customer/PaymentMethods.jsx', 'w') as f:
    f.write(content)
print('PaymentMethods fixed')
